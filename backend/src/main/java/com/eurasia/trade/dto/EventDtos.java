package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Event;
import com.eurasia.trade.entity.json.AgendaItem;
import java.time.LocalDate;
import java.util.List;

public final class EventDtos {
    private EventDtos() {
    }

    public record Request(
        String title,
        String city,
        String countryCode,
        LocalDate startDate,
        LocalDate endDate,
        String industry,
        String status,
        Double lat,
        Double lng,
        String organizer,
        String venue,
        String scale,
        String intro,
        List<String> industries,
        List<AgendaItem> agenda,
        String cover
    ) {
    }

    public record Response(
        String id,
        String title,
        String city,
        String countryCode,
        LocalDate startDate,
        LocalDate endDate,
        String industry,
        String status,
        Double lat,
        Double lng,
        String organizer,
        String venue,
        String scale,
        String intro,
        List<String> industries,
        List<AgendaItem> agenda,
        String cover
    ) {
        public static Response from(Event event) {
            return new Response(
                event.getId(),
                event.getTitle(),
                event.getCity(),
                event.getCountryCode(),
                event.getStartDate(),
                event.getEndDate(),
                event.getIndustry(),
                event.getStatus().name(),
                event.getLat(),
                event.getLng(),
                event.getOrganizer(),
                event.getVenue(),
                event.getScale(),
                event.getIntro(),
                event.getIndustries(),
                event.getAgenda(),
                event.getCover()
            );
        }
    }
}
