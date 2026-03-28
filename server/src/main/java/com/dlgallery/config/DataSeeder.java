package com.dlgallery.config;

import com.dlgallery.model.*;
import com.dlgallery.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final TagRepository tagRepository;
    private final SummaryRepository summaryRepository;
    private final PlaylistRepository playlistRepository;
    private final PlaylistSummaryRepository playlistSummaryRepository;

    @Value("${admin.username}")
    private String adminUsername;

    @Value("${admin.password}")
    private String adminPassword;

    public DataSeeder(AdminUserRepository adminUserRepository,
                      PasswordEncoder passwordEncoder,
                      TagRepository tagRepository,
                      SummaryRepository summaryRepository,
                      PlaylistRepository playlistRepository,
                      PlaylistSummaryRepository playlistSummaryRepository) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.tagRepository = tagRepository;
        this.summaryRepository = summaryRepository;
        this.playlistRepository = playlistRepository;
        this.playlistSummaryRepository = playlistSummaryRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAdminUser();
        seedTags();
        seedSampleData();
    }

    private void seedAdminUser() {
        if (!adminUserRepository.existsByUsername(adminUsername)) {
            AdminUser admin = new AdminUser(adminUsername, passwordEncoder.encode(adminPassword));
            adminUserRepository.save(admin);
            log.info("Admin user '{}' created", adminUsername);
        }
    }

    private void seedTags() {
        String[] tagNames = {"VAE", "transformers", "RL", "NLP", "vision", "generative",
            "representation-learning", "diffusion", "optimization", "attention"};

        for (String name : tagNames) {
            if (!tagRepository.existsByName(name)) {
                tagRepository.save(new Tag(name));
            }
        }
        log.info("Tags seeded");
    }

    private void seedSampleData() {
        if (summaryRepository.existsBySlug("vqvae")) {
            return;
        }

        Summary vqvae = new Summary();
        vqvae.setSlug("vqvae");
        vqvae.setTitle("Neural Discrete Representation Learning");
        vqvae.setShortTitle("VQ-VAE");
        vqvae.setAuthors("van den Oord, Vinyals, Kavukcuoglu");
        vqvae.setVenue("NeurIPS");
        vqvae.setYear(2017);
        vqvae.setTopic("representation-learning");
        vqvae.setTags(List.of("VAE", "discrete latents", "vector quantization"));
        vqvae.setTldr("VQ-VAE introduces a vector quantization layer into the VAE framework, enabling the learning of discrete latent representations. Unlike standard VAEs with continuous latent spaces, VQ-VAE maps encoder outputs to the nearest embedding in a learned codebook, producing compact discrete codes that avoid posterior collapse.");
        vqvae.setSectionsJson("""
            [
              {
                "title": "Motivation & Problem Setup",
                "description": "Why discrete latents?",
                "text": "Let us begin with the motivation behind VQ-VAE. Standard variational autoencoders use continuous latent variables, parameterized by a Gaussian posterior. While powerful, this approach has a well-known failure mode called posterior collapse. The decoder becomes so expressive that it ignores the latent code entirely. VQ-VAE sidesteps this by learning a discrete latent space. The key insight is that many modalities, such as language, speech, and reasoning, are inherently discrete. By forcing the model to use discrete codes, we get more structured, interpretable, and collapse-resistant representations."
              },
              {
                "title": "The VQ-VAE Architecture",
                "description": "Encoder, codebook, and decoder",
                "text": "The architecture has three components: an encoder, a discrete codebook, and a decoder. The encoder maps an input x to a continuous embedding z of e of x. This embedding is then quantized: we find the nearest vector in a codebook of K learned embeddings. The index of the nearest vector becomes the discrete latent code. The decoder then reconstructs the input from the selected codebook vector. The codebook is a matrix of K embedding vectors, each of dimension D. During the forward pass, the encoder output is replaced with the closest codebook entry, which is then passed to the decoder."
              },
              {
                "title": "The Quantization Step",
                "description": "Nearest-neighbor lookup and straight-through estimator",
                "text": "The quantization step is the heart of VQ-VAE. Given the encoder output z of e, we compute distances to all codebook vectors and select the nearest one. This nearest-neighbor lookup is non-differentiable, so we use the straight-through estimator. During the forward pass, the quantized vector replaces the encoder output. During the backward pass, the gradient flows straight through as if the quantization did not happen. This allows the encoder to receive useful gradients despite the discrete bottleneck."
              },
              {
                "title": "Training Objective",
                "description": "Three-part loss function",
                "text": "The loss function has three terms. First, the reconstruction loss, which measures how well the decoder reconstructs the input from the quantized code. Second, the codebook loss, which pulls codebook vectors toward the encoder outputs using an L2 distance. Third, the commitment loss, which pulls encoder outputs toward the codebook vectors, preventing the encoder from fluctuating too wildly. The codebook loss uses a stop-gradient on the encoder output. The commitment loss uses a stop-gradient on the codebook vector. A hyperparameter beta controls the commitment loss weight, typically set to 0.25."
              },
              {
                "title": "Experimental Results",
                "description": "Images, audio, and video",
                "text": "The authors demonstrate VQ-VAE on three modalities: images, audio, and video. On images like CIFAR-10 and ImageNet, VQ-VAE produces sharp reconstructions that compare favorably with continuous VAEs. On raw audio, the model learns discrete codes that capture phonetic content. When paired with a WaveNet decoder, it generates high-quality speech. On video, VQ-VAE learns temporal abstractions, generating coherent future frames by sampling in the discrete latent space. The prior over discrete codes is modeled with a separate autoregressive network, such as a PixelCNN, allowing for flexible generation."
              },
              {
                "title": "Key Takeaways",
                "description": "Impact and legacy",
                "text": "VQ-VAE demonstrated that discrete latent representations are not only viable but advantageous. It avoids posterior collapse entirely, since the decoder must rely on the discrete code to reconstruct. The codebook provides a natural clustering of the latent space. This work laid the foundation for VQ-VAE-2, which scales to high-resolution image synthesis, and directly inspired discrete tokenization approaches used in DALL-E and other multimodal models. The straight-through estimator trick for discrete variables has become a standard tool in the deep learning practitioner's toolkit."
              }
            ]
            """);
        summaryRepository.save(vqvae);

        Tag vaeTag = tagRepository.findByName("VAE").orElse(null);
        Tag repTag = tagRepository.findByName("representation-learning").orElse(null);

        Playlist playlist = new Playlist();
        playlist.setSlug("discrete-representations");
        playlist.setTitle("Foundations of Discrete Representations");
        playlist.setDescription("A curated collection exploring how neural networks learn and leverage discrete latent representations, from vector quantization to modern tokenization approaches.");
        playlist.setStatus(PlaylistStatus.PUBLISHED);
        playlist.setPublishedAt(LocalDateTime.now());
        if (vaeTag != null && repTag != null) {
            playlist.setTags(Set.of(vaeTag, repTag));
        }
        playlistRepository.save(playlist);

        PlaylistSummary ps = new PlaylistSummary();
        ps.setPlaylist(playlist);
        ps.setSummary(vqvae);
        ps.setSortOrder(0);
        playlistSummaryRepository.save(ps);

        log.info("Sample data seeded");
    }
}
