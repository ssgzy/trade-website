package com.eurasia.trade.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 国家常量目录（不建表）：启动时从 classpath seed/countries.json 载入 30 国。
 * 提供 code→国家 查询，供后续校验/展示用。
 */
@Slf4j
@Component
public class CountryCatalog {

    /** 单个国家（与前端 data/countries.json 字段一致）。 */
    public record Country(
            String code, String nameZh, String nameRu, String nameEn,
            String flag, String region, String role,
            double lat, double lng, int merchants) {}

    private final Map<String, Country> byCode = new LinkedHashMap<>();
    private final ObjectMapper objectMapper;

    public CountryCatalog(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    void load() {
        try (InputStream in = new ClassPathResource("seed/countries.json").getInputStream()) {
            List<Country> list = objectMapper.readValue(in,
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Country.class));
            for (Country c : list) byCode.put(c.code(), c);
            log.info("CountryCatalog 载入 {} 个国家常量", byCode.size());
        } catch (Exception e) {
            throw new IllegalStateException("载入 seed/countries.json 失败", e);
        }
    }

    public Country get(String code) {
        return byCode.get(code);
    }

    public boolean isValid(String code) {
        return byCode.containsKey(code);
    }

    public List<Country> all() {
        return List.copyOf(byCode.values());
    }
}
