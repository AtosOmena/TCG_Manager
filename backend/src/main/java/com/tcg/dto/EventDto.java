package com.tcg.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;

public class EventDto {

    @Data
    public static class CreateRequest {
        @NotBlank
        private String title;
        private String description;
        private LocalDateTime startDate;
        private LocalDateTime endDate;
    }

    @Data
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private String createdBy;
        private LocalDateTime createdAt;

        public Response(Long id, String title, String description, LocalDateTime startDate,
                        LocalDateTime endDate, String createdBy, LocalDateTime createdAt) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.startDate = startDate;
            this.endDate = endDate;
            this.createdBy = createdBy;
            this.createdAt = createdAt;
        }
    }
}
