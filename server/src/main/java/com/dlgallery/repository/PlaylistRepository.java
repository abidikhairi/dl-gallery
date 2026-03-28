package com.dlgallery.repository;

import com.dlgallery.model.Playlist;
import com.dlgallery.model.PlaylistStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface PlaylistRepository extends JpaRepository<Playlist, Long> {
    Optional<Playlist> findBySlug(String slug);
    boolean existsBySlug(String slug);
    Page<Playlist> findByStatus(PlaylistStatus status, Pageable pageable);

    @Query("SELECT p FROM Playlist p JOIN p.tags t WHERE p.status = :status AND t.name = :tagName")
    Page<Playlist> findByStatusAndTagName(PlaylistStatus status, String tagName, Pageable pageable);
}
