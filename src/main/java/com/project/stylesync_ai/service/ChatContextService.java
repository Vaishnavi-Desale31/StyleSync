package com.project.stylesync_ai.service;

import com.project.stylesync_ai.entity.Order;
import com.project.stylesync_ai.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Builds the order summary the assistant is allowed to see: only the logged-in
 * user's orders, and no name, email, phone or address.
 */
@Service
public class ChatContextService {

    private static final int MAX_ORDERS = 5;

    private final OrderRepository orderRepository;

    public ChatContextService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public String orderSummary(String email) {
        List<Order> orders = orderRepository.findAllByUser_Email(email).stream()
                .sorted(Comparator.comparing(Order::getId).reversed())
                .limit(MAX_ORDERS)
                .toList();

        if (orders.isEmpty()) {
            return "This customer has no orders.";
        }

        return orders.stream()
                .map(this::describe)
                .collect(Collectors.joining("\n"));
    }

    private String describe(Order order) {
        String items = order.getItems().stream()
                .map(item -> item.getProductName() + " x" + item.getQuantity())
                .collect(Collectors.joining(", "));

        return "Order #" + order.getId()
                + " | placed: " + order.getOrderDate()
                + " | status: " + order.getStatus()
                + " | payment: " + order.getPaymentMethod() + " " + order.getPaymentStatus()
                + " | total: INR " + order.getTotalAmount()
                + " | items: " + items;
    }
}
