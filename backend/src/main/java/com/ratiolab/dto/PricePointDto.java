package com.ratiolab.dto;

import java.time.LocalDate;

import com.ratiolab.entity.StockPrice;

/** One point of a price chart: the split-adjusted close on one trading day. */
public record PricePointDto(LocalDate date, double close) {

    public static PricePointDto from(StockPrice price) {
        return new PricePointDto(price.getTradeDate(), price.getClosePrice());
    }
}
