#!/bin/sh
# Atualiza o site com o ramo hostinger do GitHub. Roda pelo Cron Jobs.
# O # no fim das linhas e proposital: o editor da Hostinger grava CRLF.
C=/home/u799050115 #
G=$C/oeditor.git #
cd $C/domains/oeditor.com.br/public_html 2>/dev/null || cd $C/domains/lucid-darkcyan-cod-69.hostingersite.com/public_html || exit 1 #
test -d $G || git clone -q --bare --single-branch -b hostinger https://github.com/MjDanielSouza/oeditor.git $G || exit 1 #
git --git-dir=$G --work-tree=. fetch -q origin hostinger || exit 1 #
git --git-dir=$G --work-tree=. reset -q --hard FETCH_HEAD #
