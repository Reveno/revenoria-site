---
title: "REST"
date: 2026-08-12
tags:
  - глосарій
  - веб-програмування
draft: false
semester: 7
---
# REST

> [!definition] Визначення
> Representational State Transfer – набір архітектурних принципів побудови API: ресурси ідентифікуються через URL (іменники, не дієслова), дії визначаються HTTP-методами, сервер не зберігає стан клієнта між запитами.

> [!example] Приклад
> `GET /courses/42` – отримати ресурс; `DELETE /courses/42` – видалити той самий ресурс тим самим URL, іншим методом.

## Де розглядається
- [[courses/web-programming/lectures/11-rest-api-ta-graphql|Лекція 11. REST API та GraphQL]] – принципи REST, проєктування URL, версіонування, пагінація, OpenAPI
