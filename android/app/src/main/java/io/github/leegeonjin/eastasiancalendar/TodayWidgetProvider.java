package io.github.leegeonjin.eastasiancalendar;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.widget.RemoteViews;

/** 1×1 home-screen tile showing today's traditional month and day. */
public class TodayWidgetProvider extends AppWidgetProvider {
    private static final String ACTION_NEW_DAY =
        "io.github.leegeonjin.eastasiancalendar.action.WIDGET_NEW_DAY";

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        if (action == null) return;
        switch (action) {
            case ACTION_NEW_DAY:
            case Intent.ACTION_TIME_CHANGED:
            case Intent.ACTION_TIMEZONE_CHANGED:
            case Intent.ACTION_DATE_CHANGED:
            case Intent.ACTION_BOOT_COMPLETED:
            case Intent.ACTION_MY_PACKAGE_REPLACED:
                updateAll(context);
                break;
            default:
                break;
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        updateAll(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(
        Context context,
        AppWidgetManager manager,
        int id,
        Bundle options
    ) {
        updateAll(context);
    }

    @Override
    public void onDisabled(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        if (alarms != null) alarms.cancel(newDayIntent(context));
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, TodayWidgetProvider.class));
        if (ids.length == 0) return;

        WidgetDays today = WidgetDays.today(context, System.currentTimeMillis());
        for (int id : ids) {
            manager.updateAppWidget(id, render(context, today, manager.getAppWidgetOptions(id)));
        }
        if (today != null) scheduleNewDay(context, today.nextMidnightMillis);
    }

    private static RemoteViews render(Context context, WidgetDays today, Bundle options) {
        boolean dayFirst = today != null && today.dayFirst;
        RemoteViews views = new RemoteViews(
            context.getPackageName(),
            dayFirst ? R.layout.widget_today_day_first : R.layout.widget_today
        );
        String month = today != null ? today.month : context.getString(R.string.app_name);
        String day = today != null ? today.day : context.getString(R.string.widget_placeholder);
        views.setTextViewText(R.id.widget_month, month);
        views.setTextViewText(R.id.widget_day, day);
        views.setContentDescription(
            R.id.widget_root,
            dayFirst ? day + " " + month : month + " " + day
        );

        // Launcher cells are usually taller than wide; pad so the tile stays square like an icon.
        int widthDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        int heightDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        int padding = 0;
        if (widthDp > 0 && heightDp > widthDp) {
            float density = context.getResources().getDisplayMetrics().density;
            padding = Math.round((heightDp - widthDp) * density / 2f);
        }
        views.setViewPadding(R.id.widget_root, 0, padding, 0, padding);

        Intent launch = new Intent(context, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        views.setOnClickPendingIntent(
            R.id.widget_root,
            PendingIntent.getActivity(
                context,
                0,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            )
        );
        return views;
    }

    private static void scheduleNewDay(Context context, long atMillis) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        if (alarms == null) return;
        PendingIntent intent = newDayIntent(context);
        // RTC without wakeup: a sleeping phone gets the new date as soon as it wakes.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()) {
            alarms.setExactAndAllowWhileIdle(AlarmManager.RTC, atMillis, intent);
        } else {
            alarms.setAndAllowWhileIdle(AlarmManager.RTC, atMillis, intent);
        }
    }

    private static PendingIntent newDayIntent(Context context) {
        return PendingIntent.getBroadcast(
            context,
            0,
            new Intent(context, TodayWidgetProvider.class).setAction(ACTION_NEW_DAY),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
