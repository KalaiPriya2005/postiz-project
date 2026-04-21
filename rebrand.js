const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    });
};

const root = process.cwd();
const dirs = [
    path.join(root, 'apps/frontend/src'),
    path.join(root, 'libraries/react-shared-libraries/src'),
    path.join(root, 'libraries/helpers/src'),
    path.join(root, 'libraries/nestjs-libraries/src')
];

dirs.forEach(dir => {
    walk(dir, (file) => {
        if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.scss') || file.endsWith('.md') || file.endsWith('.json') || file.endsWith('.html')) {
            let content = fs.readFileSync(file, 'utf8');
            let original = content;

            content = content.replace(/Postiz/g, 'Aram Analytics');
            content = content.replace(/postiz\.com/g, 'aram-analytics.com');
            content = content.replace(/postiz\.pro/g, 'aram-analytics.pro');

            // Replace postiz with aram_analytics if it's part of a key or identifier
            content = content.replace(/_postiz_/g, '_aram_analytics_');
            content = content.replace(/_postiz/g, '_aram_analytics');
            content = content.replace(/postiz_/g, 'aram_analytics_');

            // Whole word "postiz"
            content = content.replace(/\bpostiz\b/gi, 'aram_analytics');

            // Replace SVG/Image paths in code strings
            content = content.replace(/postiz\.svg/g, 'aram-logo.png');
            content = content.replace(/postiz-fav\.png/g, 'favicon.png');

            if (content !== original) {
                fs.writeFileSync(file, content, 'utf8');
                console.log(`Updated ${file}`);
            }
        }
    });
});
