package com.streambridge.tv

import org.junit.Assert.*
import org.junit.Test
import java.util.concurrent.CompletableFuture
import java.util.concurrent.TimeUnit

class PhoneSourceTest {
    @Test fun acceptsOnlyExactRequestedRange() {
        val source = PhoneSource("test", 300000)
        val range = source.request(299997, 3)
        assertFalse(source.deliver(0, byteArrayOf(1, 2, 3)))
        assertFalse(source.deliver(299997, byteArrayOf(1, 2)))
        assertTrue(source.deliver(299997, byteArrayOf(1, 2, 3)))
        assertFalse(source.deliver(299997, byteArrayOf(1, 2, 3)))
        assertArrayEquals(byteArrayOf(1, 2, 3), range.data.get(1, TimeUnit.SECONDS))
    }

    @Test fun limitsRangeAndCancelsOnDisconnect() {
        val source = PhoneSource("test", 500000)
        val range = source.request(0, 500000)
        assertEquals(262144, range.count)
        source.disconnect()
        assertTrue(range.data.isCancelled)
    }
}
