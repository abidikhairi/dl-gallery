package com.dlgallery.repository;

import com.dlgallery.model.PlaylistSummary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlaylistSummaryRepository extends JpaRepository<PlaylistSummary, Long> {
    List<PlaylistSummary> findByPlaylistIdOrderBySortOrder(Long playlistId);
    Optional<PlaylistSummary> findByPlaylistIdAndSummaryId(Long playlistId, Long summaryId);
    void deleteByPlaylistIdAndSummaryId(Long playlistId, Long summaryId);
    void deleteByPlaylistId(Long playlistId);
    long countByPlaylistId(Long playlistId);
}
