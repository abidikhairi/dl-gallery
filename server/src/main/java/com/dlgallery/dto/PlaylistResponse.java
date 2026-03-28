package com.dlgallery.dto;

import com.dlgallery.model.Playlist;
import com.dlgallery.model.PlaylistSummary;

import java.time.LocalDateTime;
import java.util.List;

public record PlaylistResponse(
    Long id,
    String slug,
    String title,
    String description,
    String status,
    String coverImageUrl,
    List<TagResponse> tags,
    List<PlaylistSummaryItemResponse> summaries,
    LocalDateTime publishedAt,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public static PlaylistResponse from(Playlist p, List<PlaylistSummary> items) {
        return new PlaylistResponse(
            p.getId(), p.getSlug(), p.getTitle(), p.getDescription(),
            p.getStatus().name(), p.getCoverImageUrl(),
            p.getTags().stream().map(t -> new TagResponse(t.getId(), t.getName(), t.getColor())).toList(),
            items.stream().map(ps -> new PlaylistSummaryItemResponse(
                ps.getSortOrder(), SummaryResponse.from(ps.getSummary())
            )).toList(),
            p.getPublishedAt(), p.getCreatedAt(), p.getUpdatedAt()
        );
    }

    public static PlaylistResponse fromWithoutSummaries(Playlist p) {
        return new PlaylistResponse(
            p.getId(), p.getSlug(), p.getTitle(), p.getDescription(),
            p.getStatus().name(), p.getCoverImageUrl(),
            p.getTags().stream().map(t -> new TagResponse(t.getId(), t.getName(), t.getColor())).toList(),
            List.of(),
            p.getPublishedAt(), p.getCreatedAt(), p.getUpdatedAt()
        );
    }
}
