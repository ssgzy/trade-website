package com.eurasia.trade.entity;

import com.eurasia.trade.entity.enums.EventStatus;
import com.eurasia.trade.entity.json.AgendaItem;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Event extends BaseEntity {
    private String title;
    private String city;
    private String countryCode;
    private LocalDate startDate;
    private LocalDate endDate;
    private String industry;
    @Enumerated(EnumType.STRING)
    private EventStatus status = EventStatus.OPEN;
    private Double lat;
    private Double lng;
    private String organizer;
    private String venue;
    private String scale;
    @Column(length = 2000)
    private String intro;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> industries = new ArrayList<>();
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<AgendaItem> agenda = new ArrayList<>();
    private String cover;
}
