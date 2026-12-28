package io.github.leegeonjin.eastasiancalendar;

import android.app.Activity;
import android.app.Instrumentation;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;

public class PinWidget extends Instrumentation {
    @Override
    public void onCreate(Bundle args) {
        super.onCreate(args);
        start();
    }

    @Override
    public void onStart() {
        Context app = getTargetContext();
        Intent i = new Intent(app, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivitySync(i);
        SystemClock.sleep(3000);
        boolean ok = AppWidgetManager.getInstance(app)
            .requestPinAppWidget(new ComponentName(app, TodayWidgetProvider.class), null, null);
        SystemClock.sleep(3000);
        Bundle b = new Bundle();
        b.putString("pin", String.valueOf(ok));
        finish(Activity.RESULT_OK, b);
    }
}
