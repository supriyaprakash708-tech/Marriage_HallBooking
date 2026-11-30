ROYAL GOLD - MARRIAGE HALL BOOKING MANAGEMENT

This ZIP is based on the project you uploaded. The existing Spring Boot REST API, Java service/repository/entity classes, Maven configuration, and embedded file-based H2 database configuration have been retained. The frontend has been redesigned with a Royal Gold theme and sidebar navigation.

RUN:
1. Extract the ZIP.
2. Open Spring Tools / Eclipse.
3. File > Import > Maven > Existing Maven Projects.
4. Select the MarriageHallBooking folder and finish.
5. Run MarriageHallBookingApplication.java as Spring Boot App.
6. Open http://localhost:8080/

REQUIREMENTS: JDK 21 and Maven. Internet is needed on first Maven build and to load Bootstrap/icons from CDN.

DATABASE:
This uploaded project uses embedded H2, not MySQL. Existing H2 configuration is preserved. Database files are stored in the project's data folder. Do not delete that folder if it contains records you want to keep. H2 console: http://localhost:8080/h2-console

NAVIGATION:
Dashboard, Bookings and Reports use the existing backend. Marriage Halls and Customers are summary pages derived from existing booking records. They are not separate database modules and do not add independent hall/customer CRUD APIs.

IMPORTANT:
The ZIP contains source code only; it does not include a populated database. Your local data folder is retained only if it was present in the uploaded ZIP (the uploaded archive contained an empty data folder).
