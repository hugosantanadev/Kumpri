package com.kumpri.journey.dto;

import java.util.List;

import com.kumpri.journey.domain.JourneyCatalog.Journey;
import com.kumpri.task.domain.TaskCategory;
import com.kumpri.task.domain.TaskKind;
import com.kumpri.task.dto.ScheduleEntry;

/** Uma trilha pronta, com as missões que ela cria (para a pessoa ver antes de começar). */
public record JourneyResponse(String code, String name, String pitch, TaskCategory category, List<Mission> missions) {

    public record Mission(String name, TaskCategory category, TaskKind kind, Integer weeklyTarget,
                          List<ScheduleEntry> schedule, List<String> options) {
    }

    public static JourneyResponse of(Journey journey) {
        return new JourneyResponse(journey.code(), journey.name(), journey.pitch(), journey.category(),
                journey.missions().stream()
                        .map(mission -> new Mission(mission.name(), mission.category(), mission.kind(),
                                mission.weeklyTarget(), mission.schedule(), mission.options()))
                        .toList());
    }
}
