package com.eurasia.trade.entity.json;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ArticleBlock {
    private String type;
    private String text;
    private List<String> items;
}
