package com.dlgallery.dto;

import com.dlgallery.model.Summary;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.List;

public record SummaryResponse(
    Long id,
    String slug,
    String title,
    String shortTitle,
    String authors,
    String venue,
    Integer year,
    String topic,
    String tldr,
    List<String> tags,
    List<SectionDto> sections,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    private static final ObjectMapper mapper = new ObjectMapper();

    public static SummaryResponse from(Summary s) {
        List<SectionDto> sections;
        try {
            sections = mapper.readValue(s.getSectionsJson(), new TypeReference<>() {});
        } catch (Exception e) {
            sections = List.of();
        }
        return new SummaryResponse(
            s.getId(), s.getSlug(), s.getTitle(), s.getShortTitle(),
            s.getAuthors(), s.getVenue(), s.getYear(), s.getTopic(),
            s.getTldr(), s.getTags(), sections,
            s.getCreatedAt(), s.getUpdatedAt()
        );
    }
}
