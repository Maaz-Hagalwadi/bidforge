package com.bidforge.app.job;

import com.bidforge.app.job.enums.JobStatus;
import com.bidforge.app.job.enums.Visibility;
import com.bidforge.app.user.User;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.UUID;

public interface JobRepository extends JpaRepository<Job, UUID>, JpaSpecificationExecutor<Job> {
    List<Job> findByClient(User client);
    List<Job> findByClientOrderByCreatedAtDesc(User client);

    Page<Job> findByStatusAndVisibility(
            JobStatus status,
            Visibility visibility,
            Pageable pageable
    );
    Page<Job> findByStatusAndVisibilityAndCategoryContainingIgnoreCase(
            JobStatus status,
            Visibility visibility,
            String category,
            Pageable pageable
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT j FROM Job j WHERE j.id = :id")
    java.util.Optional<Job> findByIdWithLock(UUID id);

    @Query("SELECT ji.job.id FROM JobInvite ji WHERE ji.freelancer.id = :freelancerId")
    List<UUID> findJobIdsByFreelancerId(Long freelancerId);

    long countByStatus(JobStatus status);

    long countByStatusAndVisibility(JobStatus status, Visibility visibility);

    long countByVisibilityAndStatusInAndCreatedAtAfter(Visibility visibility,
                                                        java.util.Collection<JobStatus> statuses,
                                                        java.time.LocalDateTime createdAfter);

    @Query("SELECT COUNT(DISTINCT j.category) FROM Job j " +
           "WHERE j.status = :status AND j.visibility = :visibility AND j.category IS NOT NULL")
    long countDistinctCategoriesByStatusAndVisibility(@Param("status") JobStatus status,
                                                      @Param("visibility") Visibility visibility);

    Page<Job> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<Job> findByStatusOrderByCreatedAtDesc(JobStatus status, Pageable pageable);
}