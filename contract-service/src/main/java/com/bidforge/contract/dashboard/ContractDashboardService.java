package com.bidforge.contract.dashboard;

import com.bidforge.contract.contract.ContractRepository;
import com.bidforge.contract.contract.ContractStatus;
import com.bidforge.contract.payment.PaymentRepository;
import com.bidforge.contract.payment.PaymentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ContractDashboardService {

    private final ContractRepository contractRepository;
    private final PaymentRepository paymentRepository;

    public Map<String, Object> getClientStats(Long clientId) {
        var contracts = contractRepository.findByClientId(clientId);
        long ongoing = contracts.stream().filter(c -> c.getStatus() == ContractStatus.ACTIVE || c.getStatus() == ContractStatus.SUBMITTED || c.getStatus() == ContractStatus.REVISION_REQUESTED).count();
        long completed = contracts.stream().filter(c -> c.getStatus() == ContractStatus.COMPLETED).count();
        double totalSpent = contracts.stream().filter(c -> c.getStatus() == ContractStatus.COMPLETED).mapToDouble(c -> c.getAgreedAmount() != null ? c.getAgreedAmount() : 0).sum();
        Map<String, Object> stats = new HashMap<>();
        stats.put("ongoingContracts", ongoing);
        stats.put("completedContracts", completed);
        stats.put("totalContracts", (long) contracts.size());
        stats.put("totalSpent", totalSpent);
        return stats;
    }

    public Map<String, Object> getFreelancerStats(Long freelancerId) {
        var contracts = contractRepository.findByFreelancerId(freelancerId);
        long ongoing = contracts.stream().filter(c -> c.getStatus() == ContractStatus.ACTIVE || c.getStatus() == ContractStatus.SUBMITTED || c.getStatus() == ContractStatus.REVISION_REQUESTED).count();
        long completed = contracts.stream().filter(c -> c.getStatus() == ContractStatus.COMPLETED).count();
        long cancelled = contracts.stream().filter(c -> c.getStatus() == ContractStatus.CANCELLED).count();
        long totalForRate = completed + cancelled;
        double successRate = totalForRate > 0 ? Math.round((completed * 100.0 / totalForRate) * 10.0) / 10.0 : 100.0;
        double totalEarned = contracts.stream().filter(c -> c.getStatus() == ContractStatus.COMPLETED).mapToDouble(c -> c.getAgreedAmount() != null ? c.getAgreedAmount() : 0).sum();
        Map<String, Object> stats = new HashMap<>();
        stats.put("ongoingContracts", ongoing);
        stats.put("completedJobs", completed);
        stats.put("cancelledContracts", cancelled);
        stats.put("totalEarned", totalEarned);
        stats.put("successRate", successRate);
        return stats;
    }
}
