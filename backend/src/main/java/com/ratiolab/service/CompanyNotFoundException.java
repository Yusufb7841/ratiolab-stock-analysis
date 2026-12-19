package com.ratiolab.service;

/** Thrown when no company with the given ticker exists. The controller turns it into a 404 response. */
public class CompanyNotFoundException extends RuntimeException {

    public CompanyNotFoundException(String ticker) {
        super("No company with ticker " + ticker);
    }
}
