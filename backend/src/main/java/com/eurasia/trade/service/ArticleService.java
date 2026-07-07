package com.eurasia.trade.service;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.ArticleDtos;
import com.eurasia.trade.entity.Article;
import com.eurasia.trade.entity.enums.ArticleCategory;
import com.eurasia.trade.repository.ArticleRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ArticleService {
    private final ArticleRepository articleRepository;

    public ArticleService(ArticleRepository articleRepository) {
        this.articleRepository = articleRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ArticleDtos.Response> list(String category, Pageable pageable) {
        Specification<Article> spec = Specification.where(null);
        if (category != null && !category.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("category"), Enums.articleCategory(category, ArticleCategory.NEWS)));
        }
        return PageResponse.of(articleRepository.findAll(spec, pageable), ArticleDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public ArticleDtos.Response get(String id) {
        return ArticleDtos.Response.from(find(id));
    }

    @Transactional
    public ArticleDtos.Response create(ArticleDtos.Request request) {
        Article article = new Article();
        apply(article, request);
        return ArticleDtos.Response.from(articleRepository.save(article));
    }

    @Transactional
    public ArticleDtos.Response update(String id, ArticleDtos.Request request) {
        Article article = find(id);
        apply(article, request);
        return ArticleDtos.Response.from(articleRepository.save(article));
    }

    @Transactional
    public void delete(String id) {
        articleRepository.delete(find(id));
    }

    private void apply(Article article, ArticleDtos.Request request) {
        article.setCategory(Enums.articleCategory(request.category(), ArticleCategory.NEWS));
        article.setTitle(request.title());
        article.setSummary(request.summary());
        article.setBody(request.body() == null ? List.of() : request.body());
        article.setDate(request.date() == null ? LocalDate.now() : request.date());
        article.setTop(Boolean.TRUE.equals(request.top()));
        article.setHot(Boolean.TRUE.equals(request.hot()));
        article.setCover(request.cover());
    }

    private Article find(String id) {
        return articleRepository.findById(id).orElseThrow(() -> new NotFoundException("article", id));
    }
}
