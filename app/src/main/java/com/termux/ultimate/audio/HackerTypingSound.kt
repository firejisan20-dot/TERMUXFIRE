package com.termux.ultimate.audio

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import kotlin.random.Random

class HackerTypingSound {
    @Volatile
    var enabled: Boolean = true

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val sampleRate = 22050
    private val normalClickPcm: ShortArray = synthesizeMechanicalTuk(baseFreq = 190.0, durationMs = 26)
    private val enterClickPcm: ShortArray = synthesizeMechanicalTuk(baseFreq = 155.0, durationMs = 34)

    fun playKeyClick(isEnterOrModifier: Boolean = false) {
        if (!enabled) return
        val pcm = if (isEnterOrModifier) enterClickPcm else normalClickPcm

        scope.launch {
            runCatching {
                val minBuf = AudioTrack.getMinBufferSize(
                    sampleRate,
                    AudioFormat.CHANNEL_OUT_MONO,
                    AudioFormat.ENCODING_PCM_16BIT
                )
                val track = AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(sampleRate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build()
                    )
                    .setBufferSizeInBytes(maxOf(minBuf, pcm.size * 2))
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(pcm, 0, pcm.size)
                track.play()
                Thread.sleep(45)
                track.stop()
                track.release()
            }
        }
    }

    private fun synthesizeMechanicalTuk(baseFreq: Double, durationMs: Int): ShortArray {
        val count = (sampleRate * durationMs) / 1000
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / sampleRate
            // Fast pitch drop for tactile "tuk" body + initial switch snap
            val env = exp(-t * 140.0)
            val body = sin(2.0 * PI * (baseFreq * exp(-t * 35.0)) * t) * 0.72
            val transientSnap = if (i < count / 4) (Random.nextDouble() * 2.0 - 1.0) * 0.45 else 0.0
            val sample = ((body + transientSnap) * env).coerceIn(-1.0, 1.0)
            out[i] = (sample * Short.MAX_VALUE * 0.65).toInt().toShort()
        }
        return out
    }
}
