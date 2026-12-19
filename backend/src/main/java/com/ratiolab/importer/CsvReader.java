package com.ratiolab.importer;

import java.io.IOException;
import java.io.Reader;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.function.Consumer;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

/**
 * Knows how the dataset's CSV text is read: the header row, quoted fields,
 * and the format quirks of the numbers and dates. It knows nothing about the database.
 */
final class CsvReader {

    private CsvReader() {
        // only static methods
    }

    /** Reads a CSV file row by row, so even the large price files are never loaded at once. */
    static void forEachRow(Path file, Consumer<CSVRecord> action) throws IOException {
        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setAllowMissingColumnNames(true) // fundamentals.csv starts with an unnamed index column
                .get();
        try (Reader reader = Files.newBufferedReader(file); CSVParser parser = format.parse(reader)) {
            for (CSVRecord row : parser) {
                action.accept(row);
            }
        }
    }

    /** Money values are written as "60671000000.0" or "1.40089e+11"; both are whole numbers. Empty means null. */
    static Long parseLong(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return new BigDecimal(value).longValueExact();
    }

    /** Empty means null. */
    static Double parseDouble(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return Double.valueOf(value);
    }

    /** Uses only the first 10 characters, because some dates in prices.csv have a time suffix. */
    static LocalDate parseDate(String value) {
        return LocalDate.parse(value.substring(0, 10));
    }
}
