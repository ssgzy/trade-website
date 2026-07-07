package com.eurasia.trade.service;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.EventDtos;
import com.eurasia.trade.entity.Event;
import com.eurasia.trade.entity.enums.EventStatus;
import com.eurasia.trade.repository.EventRepository;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EventService {
    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<EventDtos.Response> list(String country, String status, String industry, Pageable pageable) {
        Specification<Event> spec = Specification.where(null);
        if (country != null && !country.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("countryCode"), country));
        }
        if (status != null && !status.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), Enums.eventStatus(status, EventStatus.OPEN)));
        }
        if (industry != null && !industry.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.like(root.get("industry"), "%" + industry + "%"));
        }
        return PageResponse.of(eventRepository.findAll(spec, pageable), EventDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public EventDtos.Response get(String id) {
        return EventDtos.Response.from(find(id));
    }

    @Transactional
    public EventDtos.Response create(EventDtos.Request request) {
        Event event = new Event();
        apply(event, request);
        return EventDtos.Response.from(eventRepository.save(event));
    }

    @Transactional
    public EventDtos.Response update(String id, EventDtos.Request request) {
        Event event = find(id);
        apply(event, request);
        return EventDtos.Response.from(eventRepository.save(event));
    }

    @Transactional
    public void delete(String id) {
        eventRepository.delete(find(id));
    }

    private void apply(Event event, EventDtos.Request request) {
        event.setTitle(request.title());
        event.setCity(request.city());
        event.setCountryCode(request.countryCode());
        event.setStartDate(request.startDate());
        event.setEndDate(request.endDate());
        event.setIndustry(request.industry());
        event.setStatus(Enums.eventStatus(request.status(), EventStatus.OPEN));
        event.setLat(request.lat());
        event.setLng(request.lng());
        event.setOrganizer(request.organizer());
        event.setVenue(request.venue());
        event.setScale(request.scale());
        event.setIntro(request.intro());
        event.setIndustries(request.industries() == null ? List.of() : request.industries());
        event.setAgenda(request.agenda() == null ? List.of() : request.agenda());
        event.setCover(request.cover());
    }

    private Event find(String id) {
        return eventRepository.findById(id).orElseThrow(() -> new NotFoundException("event", id));
    }
}
