package clinic.backend.utils;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

// UC-37, UC-38: khung chung cho danh muc ten -> ma (nghe nghiep, dan toc, quoc tich - BR-46)
/** A fixed name-to-code list; names match ignoring case and extra spaces. */
final class CodeCatalog {

    private final Map<String, String> codesByName = new LinkedHashMap<>();

    // UC-37, UC-38: nap danh muc {ma, ten}
    /** {@code entries} are {code, name} pairs. */
    CodeCatalog(String[][] entries) {
        for (String[] entry : entries) {
            alias(entry[1], entry[0]);
        }
    }

    // UC-37, UC-38: them ten goi khac cho cung 1 ma
    /** Also accept an older spelling of a listed name. */
    CodeCatalog alias(String name, String code) {
        codesByName.put(key(name), code);
        return this;
    }

    // UC-37, UC-38: tim ma theo ten, khong phan biet hoa thuong va khoang trang
    Optional<String> codeOf(String name) {
        return name == null ? Optional.empty() : Optional.ofNullable(codesByName.get(key(name)));
    }

    // UC-37, UC-38: chuan hoa ten de so khop
    private static String key(String name) {
        return String.join(" ", name.strip().split("\\s+")).toLowerCase(Locale.ROOT);
    }
}
