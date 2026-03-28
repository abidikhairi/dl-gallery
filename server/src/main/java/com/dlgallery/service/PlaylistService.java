package com.dlgallery.service;

import com.dlgallery.dto.PlaylistRequest;
import com.dlgallery.dto.PlaylistResponse;
import com.dlgallery.exception.ResourceNotFoundException;
import com.dlgallery.model.*;
import com.dlgallery.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;

@Service
public class PlaylistService {

    private final PlaylistRepository playlistRepository;
    private final PlaylistSummaryRepository playlistSummaryRepository;
    private final SummaryRepository summaryRepository;
    private final TagRepository tagRepository;

    public PlaylistService(PlaylistRepository playlistRepository,
            PlaylistSummaryRepository playlistSummaryRepository,
            SummaryRepository summaryRepository,
            TagRepository tagRepository) {
        this.playlistRepository = playlistRepository;
        this.playlistSummaryRepository = playlistSummaryRepository;
        this.summaryRepository = summaryRepository;
        this.tagRepository = tagRepository;
    }

    public Page<PlaylistResponse> findAll(@NonNull Pageable pageable) {
        return playlistRepository.findAll(pageable).map(p -> {
            var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(p.getId());
            return PlaylistResponse.from(p, items);
        });
    }

    public Page<PlaylistResponse> findPublished(Pageable pageable) {
        return playlistRepository.findByStatus(PlaylistStatus.PUBLISHED, pageable).map(p -> {
            var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(p.getId());
            return PlaylistResponse.from(p, items);
        });
    }

    public Page<PlaylistResponse> findPublishedByTag(String tagName, Pageable pageable) {
        return playlistRepository.findByStatusAndTagName(PlaylistStatus.PUBLISHED, tagName, pageable).map(p -> {
            var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(p.getId());
            return PlaylistResponse.from(p, items);
        });
    }

    public PlaylistResponse findById(@NonNull Long id) {
        Playlist p = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(p.getId());
        return PlaylistResponse.from(p, items);
    }

    public PlaylistResponse findBySlug(String slug) {
        Playlist p = playlistRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(p.getId());
        return PlaylistResponse.from(p, items);
    }

    @Transactional
    public PlaylistResponse create(PlaylistRequest request) {
        Playlist playlist = new Playlist();
        playlist.setTitle(request.title());
        playlist.setSlug(request.slug());
        playlist.setDescription(request.description());
        playlist.setCoverImageUrl(request.coverImageUrl());
        List<Long> tagIds = request.tagIds();

        if (tagIds != null) {
            playlist.setTags(new HashSet<>(tagRepository.findAllById(tagIds)));
        }

        playlist = playlistRepository.save(playlist);

        if (request.summaryIds() != null) {
            saveSummaryOrder(playlist, request.summaryIds());
        }

        var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(playlist.getId());
        return PlaylistResponse.from(playlist, items);
    }

    @Transactional
    public PlaylistResponse update(@NonNull Long id, PlaylistRequest request) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));

        playlist.setTitle(request.title());
        playlist.setSlug(request.slug());
        playlist.setDescription(request.description());
        playlist.setCoverImageUrl(request.coverImageUrl());

        List<Long> tagIds = request.tagIds();
        if (tagIds != null) {
            playlist.setTags(new HashSet<>(tagRepository.findAllById(tagIds)));
        }

        playlist = playlistRepository.save(playlist);

        List<Long> summaryIds = request.summaryIds();
        if (summaryIds != null) {
            playlistSummaryRepository.deleteByPlaylistId(playlist.getId());
            saveSummaryOrder(playlist, summaryIds);
        }

        var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(playlist.getId());
        return PlaylistResponse.from(playlist, items);
    }

    @Transactional
    public PlaylistResponse publish(@NonNull Long id) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        playlist.setStatus(PlaylistStatus.PUBLISHED);
        playlist.setPublishedAt(LocalDateTime.now());
        playlist = playlistRepository.save(playlist);
        var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(playlist.getId());
        return PlaylistResponse.from(playlist, items);
    }

    @Transactional
    public PlaylistResponse unpublish(@NonNull Long id) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        playlist.setStatus(PlaylistStatus.DRAFT);
        playlist = playlistRepository.save(playlist);
        var items = playlistSummaryRepository.findByPlaylistIdOrderBySortOrder(playlist.getId());
        return PlaylistResponse.from(playlist, items);
    }

    @Transactional
    public void delete(@NonNull Long id) {
        if (!playlistRepository.existsById(id)) {
            throw new ResourceNotFoundException("Playlist not found");
        }
        playlistSummaryRepository.deleteByPlaylistId(id);
        playlistRepository.deleteById(id);
    }

    @Transactional
    public void addSummary(@NonNull Long playlistId, @NonNull Long summaryId, int sortOrder) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        Summary summary = summaryRepository.findById(summaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found"));

        PlaylistSummary ps = new PlaylistSummary();
        ps.setPlaylist(playlist);
        ps.setSummary(summary);
        ps.setSortOrder(sortOrder);
        playlistSummaryRepository.save(ps);
    }

    @Transactional
    public void removeSummary(Long playlistId, Long summaryId) {
        playlistSummaryRepository.deleteByPlaylistIdAndSummaryId(playlistId, summaryId);
    }

    @Transactional
    public void reorderSummaries(@NonNull Long playlistId, List<Long> summaryIds) {
        playlistSummaryRepository.deleteByPlaylistId(playlistId);
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        if (summaryIds != null && playlist != null) {
            saveSummaryOrder(playlist, summaryIds);
        }
    }

    private void saveSummaryOrder(@NonNull Playlist playlist, @NonNull List<Long> summaryIds) {
        for (int i = 0; i < summaryIds.size(); i++) {
            Long summaryId = summaryIds.get(i);

            Summary summary = summaryRepository.findById(summaryId)
                    .orElseThrow(() -> new ResourceNotFoundException("Summary not found"));

            PlaylistSummary ps = new PlaylistSummary();
            ps.setPlaylist(playlist);
            ps.setSummary(summary);
            ps.setSortOrder(i);
            playlistSummaryRepository.save(ps);
        }
    }
}
