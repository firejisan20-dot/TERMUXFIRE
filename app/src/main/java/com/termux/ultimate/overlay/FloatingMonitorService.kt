package com.termux.ultimate.overlay

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.core.app.NotificationCompat
import com.termux.ultimate.MainActivity
import kotlinx.coroutines.flow.MutableStateFlow

data class CommandFeedEntry(
    val command: String,
    val status: String, // "DONE", "RUNNING", "ERROR"
    val progressPercent: Int
)

data class BackgroundTaskState(
    val taskName: String = "python3 app.py",
    val status: String = "Running",
    val progressPercent: Int = 68,
    val lastLogLine: String = "Listening on :8080...",
    val recentCommands: List<CommandFeedEntry> = listOf(
        CommandFeedEntry("pkg update -y", "DONE", 100),
        CommandFeedEntry("pip install requests", "DONE", 100),
        CommandFeedEntry("python3 app.py", "RUNNING", 68)
    )
)

class FloatingMonitorService : Service() {
    companion object {
        val taskState = MutableStateFlow(BackgroundTaskState())
        private const val CHANNEL_ID = "termux_ultimate_monitor"
    }

    private lateinit var windowManager: WindowManager
    private var rootView: LinearLayout? = null
    private var expandedCard: LinearLayout? = null
    private var isExpanded = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        startAsForeground()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        attachFloatingBubble()
    }

    private fun startAsForeground() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Termux Background Monitor",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Termux Ultimate Running")
            .setContentText(taskState.value.taskName)
            .setSmallIcon(com.termux.ultimate.R.mipmap.ic_launcher)
            .build()
        startForeground(101, notification)
    }

    private fun attachFloatingBubble() {
        val layoutType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            x = 24
            y = 260
        }

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.END
        }

        val bubbleIcon = TextView(this).apply {
            text = ">_ ${taskState.value.progressPercent}%"
            setTextColor(Color.RED)
            textSize = 13f
            gravity = Gravity.CENTER
            setPadding(26, 20, 26, 20)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.BLACK)
                setStroke(4, Color.RED)
            }
        }

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            setPadding(28, 24, 28, 24)
            background = GradientDrawable().apply {
                cornerRadius = 20f
                setColor(Color.parseColor("#0D0000"))
                setStroke(3, Color.RED)
            }
        }

        val state = taskState.value
        val titleView = TextView(this).apply {
            text = "Active: ${state.taskName} [${state.status} · ${state.progressPercent}%]"
            setTextColor(Color.RED)
            textSize = 13f
        }
        val progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progress = state.progressPercent
        }
        val feedText = state.recentCommands.joinToString("\n") { entry ->
            "[${entry.status} ${entry.progressPercent}%] $ ${entry.command}"
        }
        val logView = TextView(this).apply {
            text = "$feedText\n\nOutput: ${state.lastLogLine}"
            setTextColor(Color.parseColor("#FF7777"))
            textSize = 11f
        }
        val openBtn = Button(this).apply {
            text = "Open Termux"
            setBackgroundColor(Color.RED)
            setTextColor(Color.BLACK)
            setOnClickListener {
                startActivity(
                    Intent(this@FloatingMonitorService, MainActivity::class.java)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                )
                stopSelf()
            }
        }

        card.addView(titleView)
        card.addView(progressBar)
        card.addView(logView)
        card.addView(openBtn)

        var initialX = 0
        var initialY = 0
        var touchX = 0f
        var touchY = 0f
        var moved = false

        bubbleIcon.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (touchX - event.rawX).toInt()
                    val dy = (event.rawY - touchY).toInt()
                    if (kotlin.math.abs(dx) > 6 || kotlin.math.abs(dy) > 6) moved = true
                    params.x = initialX + dx
                    params.y = initialY + dy
                    windowManager.updateViewLayout(container, params)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) {
                        isExpanded = !isExpanded
                        card.visibility = if (isExpanded) View.VISIBLE else View.GONE
                    }
                    true
                }
                else -> false
            }
        }

        container.addView(bubbleIcon)
        container.addView(card)
        rootView = container
        expandedCard = card
        windowManager.addView(container, params)
    }

    override fun onDestroy() {
        super.onDestroy()
        rootView?.let { windowManager.removeView(it) }
    }
}
