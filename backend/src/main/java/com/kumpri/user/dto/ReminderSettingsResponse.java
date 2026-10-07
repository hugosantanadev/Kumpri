package com.kumpri.user.dto;

import java.time.LocalTime;

import com.kumpri.user.domain.ReminderSettings;

public record ReminderSettingsResponse(boolean tasksEnabled, int leadMinutes, LocalTime bedtime, LocalTime wakeTime) {

    public static ReminderSettingsResponse of(ReminderSettings settings) {
        return new ReminderSettingsResponse(settings.isTasksEnabled(), settings.getLeadMinutes(),
                settings.getBedtime(), settings.getWakeTime());
    }
}
