package com.dlgallery.controller;

import com.dlgallery.dto.PlaylistResponse;
import com.dlgallery.dto.SummaryResponse;
import com.dlgallery.dto.TagResponse;
import com.dlgallery.service.PlaylistService;
import com.dlgallery.service.SummaryService;
import com.dlgallery.service.TagService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public")
public class PublicController {

    private final PlaylistService playlistService;
    private final SummaryService summaryService;
    private final TagService tagService;

    public PublicController(PlaylistService playlistService, SummaryService summaryService, TagService tagService) {
        this.playlistService = playlistService;
        this.summaryService = summaryService;
        this.tagService = tagService;
    }

    @GetMapping("/playlists")
    public ResponseEntity<Page<PlaylistResponse>> getPlaylists(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String tag) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<PlaylistResponse> result = tag != null
            ? playlistService.findPublishedByTag(tag, pageable)
            : playlistService.findPublished(pageable);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/playlists/{slug}")
    public ResponseEntity<PlaylistResponse> getPlaylist(@PathVariable String slug) {
        return ResponseEntity.ok(playlistService.findBySlug(slug));
    }

    @GetMapping("/summaries/{slug}")
    public ResponseEntity<SummaryResponse> getSummary(@PathVariable String slug) {
        return ResponseEntity.ok(summaryService.findBySlug(slug));
    }

    @GetMapping("/tags")
    public ResponseEntity<List<TagResponse>> getTags() {
        return ResponseEntity.ok(tagService.findAll());
    }

    @GetMapping("/search")
    public ResponseEntity<Page<SummaryResponse>> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(summaryService.search(q, PageRequest.of(page, size)));
    }
}
