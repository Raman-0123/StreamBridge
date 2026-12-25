Pod::Spec.new do |s|
  s.name = 'StreamBridgeLan'
  s.version = '1.0.0'
  s.summary = 'StreamBridge local transport'
  s.author = 'StreamBridge'
  s.homepage = 'https://example.org'
  s.source = { :path => '.' }
  s.platform = :ios, '15.1'
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
