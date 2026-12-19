package com.ratiolab.importer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.apache.commons.csv.CSVRecord;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** The format quirks of the dataset, tested directly. */
class CsvReaderTest {

    @Test
    void parsesMoneyWrittenAsDecimalOrInScientificNotation() {
        assertEquals(60_671_000_000L, CsvReader.parseLong("60671000000.0"));
        assertEquals(140_089_000_000L, CsvReader.parseLong("1.40089e+11"));
        assertEquals(-11_247_000_000L, CsvReader.parseLong("-11247000000.0"));
        assertNull(CsvReader.parseLong(""));
    }

    @Test
    void rejectsMoneyThatIsNotAWholeNumber() {
        assertThrows(ArithmeticException.class, () -> CsvReader.parseLong("12.5"));
    }

    @Test
    void parsesDecimalsAndEmptyValues() {
        assertEquals(9.28, CsvReader.parseDouble("9.28"));
        assertNull(CsvReader.parseDouble(""));
    }

    @Test
    void ignoresTheTimeSuffixOfDates() {
        assertEquals(LocalDate.of(2015, 6, 30), CsvReader.parseDate("2015-06-30"));
        assertEquals(LocalDate.of(2015, 6, 30), CsvReader.parseDate("2015-06-30 00:00:00"));
    }

    @Test
    void readsRowsByColumnNameWithAnUnnamedFirstColumnAndQuotedCommas(@TempDir Path folder) throws IOException {
        Path file = folder.resolve("sample.csv");
        Files.writeString(file, """
                ,Ticker Symbol,Address
                0,AAPL,"Cupertino, California"
                1,MSFT,"Redmond, Washington"
                """);

        List<CSVRecord> rows = new ArrayList<>();
        CsvReader.forEachRow(file, rows::add);

        assertEquals(2, rows.size());
        assertEquals("AAPL", rows.get(0).get("Ticker Symbol"));
        assertEquals("Cupertino, California", rows.get(0).get("Address"));
        assertEquals("MSFT", rows.get(1).get("Ticker Symbol"));
    }
}
