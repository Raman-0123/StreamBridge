@file:androidx.media3.common.util.UnstableApi
package com.streambridge.tv

import android.net.Uri
import androidx.media3.common.C
import androidx.media3.datasource.BaseDataSource
import androidx.media3.datasource.DataSpec
import java.io.IOException
import java.util.concurrent.CompletableFuture
import java.util.concurrent.TimeUnit

class PhoneSource(val id: String, private val size: Long) : BaseDataSource(true) {
    data class Range(val offset: Long, val count: Int, val data: CompletableFuture<ByteArray>)
    @Volatile private var closed = false
    @Volatile var pending: Range? = null
        private set
    private var offset = 0L
    private var remaining = 0L
    private var buffer = ByteArray(0)
    private var cursor = 0
    private var spec: DataSpec? = null

    override fun open(dataSpec: DataSpec): Long {
        transferInitializing(dataSpec)
        offset = dataSpec.position
        if (closed || offset > size) throw IOException("Invalid phone range")
        remaining = if (dataSpec.length == C.LENGTH_UNSET.toLong()) size - offset else minOf(size - offset, dataSpec.length)
        spec = dataSpec
        transferStarted(dataSpec)
        return remaining
    }

    override fun getUri(): Uri? = spec?.uri

    internal fun request(offset: Long, remaining: Long): Range {
        val range = Range(offset, minOf(remaining, 262144L).toInt(), CompletableFuture())
        pending = range
        if (closed) range.data.cancel(true)
        return range
    }

    override fun read(target: ByteArray, start: Int, length: Int): Int {
        if (length == 0) return 0
        if (closed) throw IOException("File disconnected")
        if (remaining == 0L) return C.RESULT_END_OF_INPUT
        if (cursor == buffer.size) {
            val request = request(offset, remaining)
            buffer = try { request.data.get(15, TimeUnit.SECONDS) }
            catch (_: Exception) { throw IOException("Phone unavailable") }
            finally { pending = null }
            cursor = 0
        }
        val count = minOf(length, buffer.size - cursor)
        buffer.copyInto(target, start, cursor, cursor + count)
        cursor += count
        remaining -= count
        offset += count
        bytesTransferred(count)
        return count
    }

    fun deliver(offset: Long, bytes: ByteArray): Boolean {
        val range = pending ?: return false
        return offset == range.offset && bytes.size == range.count && range.data.complete(bytes)
    }

    fun disconnect() {
        closed = true
        pending?.data?.cancel(true)
    }

    override fun close() {
        buffer = ByteArray(0)
        cursor = 0
        if (spec != null) transferEnded()
        spec = null
    }
}
