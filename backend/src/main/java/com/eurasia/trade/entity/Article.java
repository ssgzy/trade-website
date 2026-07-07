package com.eurasia.trade.entity;

import com.eurasia.trade.entity.enums.ArticleCategory;
import com.eurasia.trade.entity.json.ArticleBlock;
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
public class Article extends BaseEntity {
    @Enumerated(EnumType.STRING)
    private ArticleCategory category = ArticleCategory.NEWS;
    private String title;
    @Column(length = 1000)
    private String summary;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<ArticleBlock> body = new ArrayList<>();
    private LocalDate date;
    private boolean top;
    private boolean hot;
    private String cover;
}
