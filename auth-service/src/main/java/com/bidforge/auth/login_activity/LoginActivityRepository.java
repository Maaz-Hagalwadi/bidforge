package com.bidforge.auth.login_activity;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoginActivityRepository extends JpaRepository<LoginActivity, Long> {

    Page<LoginActivity> findByUserId(Long userId, Pageable pageable);
}

