# Builds index.html from src/ (base styles, extras, Ant Design tokens, app script)
import re
head=open('src/head.html',encoding='utf-8').read()
css=open('src/base.css',encoding='utf-8').read()+open('src/extra.css',encoding='utf-8').read()+open('src/tokens.css',encoding='utf-8').read()+open('src/motion.css',encoding='utf-8').read()+open('src/recipe.css',encoding='utf-8').read()
js=open('src/app.js',encoding='utf-8').read()
html=head.replace('/*CSS*/',css).replace('/*JS*/',js)
open('index.html','w',encoding='utf-8').write(html)
print('index.html',len(html),'bytes')
