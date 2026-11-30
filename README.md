# Marriage Hall Booking Management System

A Maven-based Marriage Hall Booking Management System built with Java 21, Spring Boot 3.3.5, Spring Data JPA, Bean Validation, an embedded H2 database, and a browser-based dashboard.

## Main features

- Create, view, update, delete, and search marriage hall bookings.
- Search by customer name or hall name.
- Prevent duplicate bookings for the same hall and event date.
- Validate customer name, hall name, future event date, hall capacity greater than 50, rent greater than zero, and booking status.
- Dashboard counts for total, pending, confirmed, and cancelled bookings.
- Confirmed booking revenue.
- Date-wise reports using From Date and To Date.
- Date-range report totals, confirmed revenue, most frequently booked hall, and monthly booking chart.
- Download date-wise booking details as a CSV file that opens in Excel.
- Embedded, persistent H2 database. No MySQL server or MySQL Workbench is needed.
- H2 database browser console.

## Requirements

- JDK 21
- Apache Maven 3.9+ (or Maven support in Spring Tools / Eclipse)
- Internet connection on the first Maven build so dependencies can be downloaded

MySQL is not required.

## Import into Spring Tools / Eclipse

1. Extract `MarriageHallBooking_COMPLETE_MAVEN_PROJECT.zip`.
2. Open Spring Tools or Eclipse.
3. Choose **File > Import > Maven > Existing Maven Projects**.
4. Browse to the extracted `MarriageHallBooking` folder.
5. Select the `pom.xml` file and click **Finish**.
6. Right-click the project and select **Maven > Update Project**. If prompted, enable **Force Update**.
7. Open `src/main/java/com/example/marriagehallbooking/MarriageHallBookingApplication.java`.
8. Right-click the file and choose **Run As > Spring Boot App**.
9. Wait until the console displays that Tomcat started on port 8080.
10. Open `http://localhost:8080/` in your browser.

## H2 database details

The application uses an embedded file-based H2 database. The database files are created in the project's `data` folder:

- JDBC URL: `jdbc:h2:file:./data/marriagehallbooking`
- Username: `sa`
- Password: leave blank
- Driver: `org.h2.Driver`

The data is retained when the application is stopped and started again. Do not delete the files in `data` if you want to keep your bookings.

### H2 Console

1. Start the Spring Boot application.
2. Open `http://localhost:8080/h2-console`.
3. Use the JDBC URL `jdbc:h2:file:./data/marriagehallbooking`.
4. Username: `sa`.
5. Password: leave it empty.
6. Click **Connect**.
7. The table name is `MARRIAGEHALLBOOKINGS` (H2 may display it in uppercase).

## Dashboard and date-wise report

The home page displays all-time booking totals and confirmed revenue. In **Date-wise booking performance**:

1. Choose a From Date.
2. Choose a To Date.
3. Click **Generate**.
4. The page displays the bookings scheduled in that date range, status counts, confirmed revenue, the most booked hall, and a monthly booking chart.
5. Click **Download CSV** to download the matching booking rows. The CSV can be opened in Microsoft Excel.

Revenue is calculated only from bookings whose status is `CONFIRMED`. Pending and cancelled bookings are not counted as revenue.

## REST API endpoints

Base URL: `http://localhost:8080/api/bookings`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings` | Get all bookings |
| GET | `/api/bookings/{id}` | Get a booking by ID |
| PUT | `/api/bookings/{id}` | Update a booking |
| DELETE | `/api/bookings/{id}` | Delete a booking |
| GET | `/api/bookings/search/customer?name=Rahul` | Search by customer |
| GET | `/api/bookings/search/hall?name=Royal%20Palace` | Search by hall |
| GET | `/api/bookings/search/date-range?startDate=2026-12-01&endDate=2026-12-31` | Get bookings in a date range |
| GET | `/api/bookings/reports/summary?startDate=2026-12-01&endDate=2026-12-31` | Get performance totals and monthly counts |
| GET | `/api/bookings/reports/csv?startDate=2026-12-01&endDate=2026-12-31` | Download date-range CSV |

## Sample POST JSON

Use a future date. Hall capacity must be greater than 50.

```json
{
  "customerName": "Rahul Sharma",
  "hallName": "Royal Palace",
  "eventDate": "2027-02-25",
  "hallCapacity": 500,
  "rentAmount": 75000.00,
  "bookingStatus": "PENDING"
}
```

Allowed booking statuses: `PENDING`, `CONFIRMED`, `CANCELLED`.

## Important notes

- A new H2 database starts empty. Add your own booking records using the dashboard or REST API.
- The same hall cannot be booked twice for the same event date.
- Event dates must be in the future when creating or updating a booking.
- HTTP 409 means a hall/date booking conflict; HTTP 400 means validation or date-range input is invalid; HTTP 404 means a booking ID was not found.
- The H2 database is local to this computer/project folder. It is not a shared online database.
- The browser dashboard loads Bootstrap from a CDN, so the first page load needs internet access for its styling and modal components.
