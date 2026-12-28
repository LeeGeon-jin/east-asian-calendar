package io.github.leegeonjin.eastasiancalendar;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/**
 * 1×1 home-screen tile showing today's traditional month and day.
 * Text is written by the Capacitor bridge when the app opens / settings change.
 */
public class TodayWidgetProvider extends AppWidgetProvider {
    public static final String PREFS = "east_asian_calendar_widget";
    public static final String KEY_MONTH = "monthLine";
    public static final String KEY_DAY = "dayLine";
    public static final String KEY_COMBINED = "combined";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            updateAppWidget(context, manager, id);
        }
    }

    public static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(
            new ComponentName(context, TodayWidgetProvider.class)
        );
        for (int id : ids) {
            updateAppWidget(context, manager, id);
        }
    }

    static void updateAppWidget(Context context, AppWidgetManager manager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String month = prefs.getString(KEY_MONTH, "");
        String day = prefs.getString(KEY_DAY, "");
        if (month.isEmpty() && day.isEmpty()) {
            String combined = prefs.getString(KEY_COMBINED, "");
            if (!combined.isEmpty()) {
                // Fallback: show combined on the day line.
                day = combined;
            } else {
                day = context.getString(R.string.widget_placeholder);
            }
        }

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_today);
        views.setTextViewText(R.id.widget_month, month);
        views.setTextViewText(R.id.widget_day, day);

        Intent launch = new Intent(context, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
            context,
            0,
            launch,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pi);

        manager.updateAppWidget(appWidgetId, views);
    }
}
