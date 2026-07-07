package com.eurasia.trade.entity.json;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgendaItem {
    private String date;
    private String time;
    private String topic;
}
