import ExpoModulesCore
import Foundation
import CryptoKit
import Security

private final class PinnedRequest: NSObject, URLSessionTaskDelegate {
    let pin: String
    var observed = ""
    init(_ pin: String) { self.pin = pin }

    func urlSession(_ session: URLSession, task: URLSessionTask, didReceive challenge: URLAuthenticationChallenge,
                    completionHandler: @escaping (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        guard let trust = challenge.protectionSpace.serverTrust,
              let leaf = SecTrustGetCertificateAtIndex(trust, 0) else {
            completionHandler(.cancelAuthenticationChallenge, nil)
            return
        }
        observed = SHA256.hash(data: SecCertificateCopyData(leaf) as Data).map { String(format: "%02x", $0) }.joined()
        if observed == pin {
            completionHandler(.useCredential, URLCredential(trust: trust))
        } else {
            completionHandler(.cancelAuthenticationChallenge, nil)
        }
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}

private final class Discovery: NSObject, NetServiceBrowserDelegate, NetServiceDelegate {
    let browser = NetServiceBrowser()
    var services = [NetService]()
    let emit: ([String: String]) -> Void
    init(_ emit: @escaping ([String: String]) -> Void) { self.emit = emit }
    func start() {
        browser.delegate = self
        browser.searchForServices(ofType: "_streambridge._tcp.", inDomain: "local.")
    }
    func stop() {
        browser.stop()
        services.forEach { $0.stop() }
        services.removeAll()
    }
    func netServiceBrowser(_ browser: NetServiceBrowser, didFind service: NetService, moreComing: Bool) {
        services.append(service)
        service.delegate = self
        service.resolve(withTimeout: 5)
    }
    func netServiceDidResolveAddress(_ sender: NetService) {
        for data in sender.addresses ?? [] {
            var address = sockaddr_in()
            guard data.count >= MemoryLayout<sockaddr_in>.size else { continue }
            _ = withUnsafeMutableBytes(of: &address) { data.copyBytes(to: $0) }
            guard address.sin_family == AF_INET else { continue }
            let host = String(cString: inet_ntoa(address.sin_addr))
            emit(["address": "\(host):\(sender.port)", "name": sender.name])
            break
        }
    }
}

public final class BridgeModule: Module {
    private var discovery: Discovery?
    public func definition() -> ModuleDefinition {
        Name("StreamBridgeLan")
        Events("device")
        Function("discover") {
            DispatchQueue.main.async {
                self.discovery?.stop()
                self.discovery = Discovery { [weak self] in self?.sendEvent("device", $0) }
                self.discovery?.start()
            }
        }
        Function("stop") { DispatchQueue.main.async { self.discovery?.stop() } }
        OnDestroy { [weak self] in DispatchQueue.main.async { self?.discovery?.stop() } }
        AsyncFunction("request") { (address: String, pin: String, body: String, promise: Promise) in
            guard address.range(of: "^[0-9.]+:[0-9]{1,5}$", options: .regularExpression) != nil,
                  !pin.isEmpty || body.isEmpty, let url = URL(string: "https://\(address)/v1") else {
                promise.resolve("")
                return
            }
            let delegate = PinnedRequest(pin)
            let config = URLSessionConfiguration.ephemeral
            config.timeoutIntervalForResource = 6
            config.connectionProxyDictionary = [:]
            let session = URLSession(configuration: config, delegate: delegate, delegateQueue: nil)
            var request = URLRequest(url: url)
            request.httpMethod = "POST"
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = Data(body.utf8)
            session.dataTask(with: request) { data, response, error in
                defer { session.finishTasksAndInvalidate() }
                if pin.isEmpty { promise.resolve(delegate.observed) }
                else if let data = data, data.count <= 16384, (response as? HTTPURLResponse)?.statusCode == 200 {
                    promise.resolve(String(data: data, encoding: .utf8) ?? "")
                } else { promise.resolve("") }
            }.resume()
        }
    }
}
