E commerce website

Frontend :

    --> React + Typescript
    --> React hot toster for messages show
    --> Redux tool kit to store data in structure formate
    --> Threre are User & attractive Admin pages
    --> only admin create account if know secrate
    --> tailwind + simple css

Backend :

    --> Node + typescript
    --> prisma for table migration
    --> Redis for temporary data store and fastly access
    --> bcryption for hasing password
    --> Auth middleware for check user loggeden or not
    --> APIresponse & APIerror class for response of request in structure way

Database :

    --> PostgresSQL
    --> Structure data store
    --> Relationship exist

===================================================================
                        Migration Command
===================================================================

    ---> Devlopment :
                        -> npx prisma migrate dev init
                        -> npx prisma generate

    --> production :
                         -> npx prisma migrate depoly
                         -> npx prisma generate
