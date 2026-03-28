package com.dlgallery.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record SummaryRequest(
    @NotBlank String title,
    String shortTitle,
    @NotBlank String slug,
    @NotBlank String authors,
    String venue,
    Integer year,
    String topic,
    String tldr,
    List<String> tags,
    @NotNull List<SectionDto> sections
) {}
