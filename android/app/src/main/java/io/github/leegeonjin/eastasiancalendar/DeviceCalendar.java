package io.github.leegeonjin.eastasiancalendar;

import android.content.ContentProviderOperation;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.OperationApplicationException;
import android.database.Cursor;
import android.net.Uri;
import android.os.RemoteException;
import android.provider.CalendarContract;
import android.provider.CalendarContract.Calendars;
import android.provider.CalendarContract.Events;
import android.provider.CalendarContract.Reminders;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;

/**
 * Writes event occurrences into a calendar of our own on the phone.
 *
 * A local calendar is used rather than a synced account: it needs no account or network,
 * and it accepts the "09:00 on the day" reminder of all-day events, which is a negative
 * number of minutes that online calendar services refuse.
 */
final class DeviceCalendar {
    private static final String ACCOUNT_NAME = "East Asian Calendar";
    private static final int COLOR = 0xFFC45C26;
    private static final int EVENTS_PER_BATCH = 50;

    private DeviceCalendar() {}

    /** {@code event}: { title, notes?, allDay, startTime?, endTime?, reminderMinutes?, dates[] } */
    static int insert(Context context, String calendarName, JSONObject event)
        throws JSONException, RemoteException, OperationApplicationException {
        ContentResolver resolver = context.getContentResolver();
        long calendarId = findOrCreateCalendar(resolver, calendarName);
        JSONArray dates = event.getJSONArray("dates");
        ArrayList<ContentProviderOperation> batch = new ArrayList<>();
        for (int i = 0; i < dates.length(); i++) {
            int eventIndex = batch.size();
            batch.add(
                ContentProviderOperation.newInsert(Events.CONTENT_URI)
                    .withValues(eventValues(calendarId, event, LocalDate.parse(dates.getString(i))))
                    .build()
            );
            if (!event.isNull("reminderMinutes")) {
                batch.add(
                    ContentProviderOperation.newInsert(Reminders.CONTENT_URI)
                        .withValueBackReference(Reminders.EVENT_ID, eventIndex)
                        .withValue(Reminders.MINUTES, event.getInt("reminderMinutes"))
                        .withValue(Reminders.METHOD, Reminders.METHOD_ALERT)
                        .build()
                );
            }
            if ((i + 1) % EVENTS_PER_BATCH == 0 || i == dates.length() - 1) {
                resolver.applyBatch(CalendarContract.AUTHORITY, batch);
                batch.clear();
            }
        }
        return dates.length();
    }

    private static ContentValues eventValues(long calendarId, JSONObject event, LocalDate date)
        throws JSONException {
        ContentValues values = new ContentValues();
        values.put(Events.CALENDAR_ID, calendarId);
        values.put(Events.TITLE, event.getString("title"));
        String notes = event.optString("notes");
        if (!notes.isEmpty()) values.put(Events.DESCRIPTION, notes);
        if (event.getBoolean("allDay")) {
            // All-day events are stored as UTC midnights.
            values.put(Events.ALL_DAY, 1);
            values.put(Events.EVENT_TIMEZONE, "UTC");
            values.put(Events.DTSTART, date.atStartOfDay().toInstant(ZoneOffset.UTC).toEpochMilli());
            values.put(
                Events.DTEND,
                date.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC).toEpochMilli()
            );
        } else {
            ZoneId zone = ZoneId.systemDefault();
            long start = millis(date, event.getString("startTime"), zone);
            long end = millis(date, event.getString("endTime"), zone);
            values.put(Events.EVENT_TIMEZONE, zone.getId());
            values.put(Events.DTSTART, start);
            values.put(Events.DTEND, Math.max(start, end));
        }
        return values;
    }

    private static long millis(LocalDate date, String time, ZoneId zone) {
        return date.atTime(LocalTime.parse(time)).atZone(zone).toInstant().toEpochMilli();
    }

    private static long findOrCreateCalendar(ContentResolver resolver, String name) {
        try (
            Cursor cursor = resolver.query(
                Calendars.CONTENT_URI,
                new String[] { Calendars._ID },
                Calendars.ACCOUNT_TYPE + " = ? AND " + Calendars.ACCOUNT_NAME + " = ?",
                new String[] { CalendarContract.ACCOUNT_TYPE_LOCAL, ACCOUNT_NAME },
                null
            )
        ) {
            if (cursor != null && cursor.moveToFirst()) return cursor.getLong(0);
        }

        ContentValues values = new ContentValues();
        values.put(Calendars.ACCOUNT_NAME, ACCOUNT_NAME);
        values.put(Calendars.ACCOUNT_TYPE, CalendarContract.ACCOUNT_TYPE_LOCAL);
        values.put(Calendars.OWNER_ACCOUNT, ACCOUNT_NAME);
        values.put(Calendars.NAME, ACCOUNT_NAME);
        values.put(Calendars.CALENDAR_DISPLAY_NAME, name);
        values.put(Calendars.CALENDAR_COLOR, COLOR);
        values.put(Calendars.CALENDAR_ACCESS_LEVEL, Calendars.CAL_ACCESS_OWNER);
        values.put(Calendars.VISIBLE, 1);
        values.put(Calendars.SYNC_EVENTS, 1);
        // Creating a calendar is only allowed to "sync adapters", including for local accounts.
        Uri uri = Calendars.CONTENT_URI.buildUpon()
            .appendQueryParameter(CalendarContract.CALLER_IS_SYNCADAPTER, "true")
            .appendQueryParameter(Calendars.ACCOUNT_NAME, ACCOUNT_NAME)
            .appendQueryParameter(Calendars.ACCOUNT_TYPE, CalendarContract.ACCOUNT_TYPE_LOCAL)
            .build();
        Uri created = resolver.insert(uri, values);
        if (created == null) throw new IllegalStateException("Calendar was not created");
        return ContentUris.parseId(created);
    }
}
