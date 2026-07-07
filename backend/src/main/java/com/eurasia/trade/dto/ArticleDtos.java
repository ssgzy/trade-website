package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Article;
import com.eurasia.trade.entity.json.ArticleBlock;
import java.time.LocalDate;
import java.util.List;

public final class ArticleDtos {
    private ArticleDtos() {
    }

    public record Request(
        String category,
        String title,
        String summary,
        List<ArticleBlock> body,
        LocalDate date,
        Boolean top,
        Boolean hot,
        String cover
    ) {
    }

    public record Response(
        String id,
        String category,
        String title,
        String summary,
        List<ArticleBlock> body,
        LocalDate date,
        boolean top,
        boolean hot,
        String cover
    ) {
        public static Response from(Article article) {
            return new Response(
                article.getId(),
                article.getCategory().name(),
                article.getTitle(),
                article.getSummary(),
                article.getBody(),
                article.getDate(),
                article.isTop(),
                article.isHot(),
                article.getCover()
            );
        }
    }
}
