---
title: "CI-CD"
date: 2026-08-12
tags:
  - глосарій
  - веб-програмування
draft: false
semester: 7
---
# CI/CD

> [!definition] Визначення
> Continuous Integration/Continuous Deployment – автоматичний запуск перевірок (тести, лінтер) при кожній зміні коду (CI) і автоматичне розгортання застосунку після успішного проходження цих перевірок (CD).

> [!example] Приклад
> Workflow GitHub Actions, що запускає `npm test` при кожному pull request і блокує злиття в `main`, якщо тести провалились.

## Де розглядається
- [[courses/web-programming/lectures/14-git-ci-cd-deploi-ta-ekonomika-vebrozrobky|Лекція 14. Git, CI-CD, деплой та економіка веброзробки]] – гілки, pull request, GitHub Actions, Docker, деплой
