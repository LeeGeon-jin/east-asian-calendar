package io.github.leegeonjin.eastasiancalendar;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

/**
 * Table of upcoming traditional dates, computed by the app's calendar engine and
 * read by the widget without opening the app.
 */
final class WidgetDays {
    private static final String PREFS = "east_asian_calendar_widget";
    private static final String KEY_TABLE = "table";

    final boolean dayFirst;
    final String month;
    final String day;
    final long nextMidnightMillis;

    private WidgetDays(boolean dayFirst, String month, String day, long nextMidnightMillis) {
        this.dayFirst = dayFirst;
        this.month = month;
        this.day = day;
        this.nextMidnightMillis = nextMidnightMillis;
    }

    /** {@code table}: { offsetHours, dayFirst, days: { "YYYY-MM-DD": [month, day] } } */
    static void save(Context context, JSONObject table) {
        prefs(context).edit().putString(KEY_TABLE, table.toString()).apply();
    }

    /** Today's entry, or null when the app has not run yet or the table has run out. */
    static WidgetDays today(Context context, long nowMillis) {
        String raw = prefs(context).getString(KEY_TABLE, null);
        if (raw == null) return null;
        try {
            JSONObject table = new JSONObject(raw);
            // The app defines "today" by the calendar system's fixed UTC offset
            // (todayInSystem), not by the phone's time zone.
            ZoneOffset offset = ZoneOffset.ofHours(table.getInt("offsetHours"));
            LocalDate today = Instant.ofEpochMilli(nowMillis).atOffset(offset).toLocalDate();
            JSONArray entry = table.getJSONObject("days").optJSONArray(today.toString());
            if (entry == null) return null;
            return new WidgetDays(
                table.optBoolean("dayFirst"),
                entry.getString(0),
                entry.getString(1),
                today.plusDays(1).atStartOfDay().toInstant(offset).toEpochMilli()
            );
        } catch (JSONException e) {
            return null;
        }
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
