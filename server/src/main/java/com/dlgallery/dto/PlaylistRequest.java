package com.dlgallery.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record PlaylistRequest(
    @NotBlank String title,
    @NotBlank String slug,
    String description,
    String coverImageUrl,
    List<Long> tagIds,
    List<Long> summaryIds
) {}
