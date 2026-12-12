const fs = require('fs');
const path = require('path');

const mdPath = 'docs/import samples/perk-flaw-ach/pfa.md';
const jsonPath = 'docs/import samples/perk-flaw-ach/pfa.json';

const content = fs.readFileSync(mdPath, 'utf8');

const data = {
    metadata: {
        sourceFile: 'pfa.md',
        dateGenerated: new Date().toISOString()
    },
    perks: [],
    flaws: [],
    achievements: {
        levelSummary: []
    },
    benefits: []
};

const sections = content.split(/^## /m);

sections.forEach(section => {
    if (section.startsWith('Perks')) {
        const perks = section.split(/^### /m).slice(1);
        perks.forEach(p => {
            const lines = p.trim().split('\n');
            const name = lines[0].trim();
            const costMatch = p.match(/\*\*Cost:\*\* (.*)/);
            const abilityMatch = p.match(/\*\*Ability:\*\* (.*)/);
            const typeMatch = p.match(/\*\*Type:\*\* (.*)/);
            const description = lines.slice(1).filter(l => !l.startsWith('**')).join(' ').trim();
            
            data.perks.push({
                name,
                cost: costMatch ? costMatch[1].trim() : "",
                ability: abilityMatch ? abilityMatch[1].trim() : "",
                perkType: typeMatch ? typeMatch[1].trim() : "",
                description
            });
        });
    } else if (section.startsWith('Flaws')) {
        const flaws = section.split(/^### /m).slice(1);
        flaws.forEach(f => {
            const lines = f.trim().split('\n');
            const name = lines[0].trim();
            const bonusSPMatch = f.match(/\*\*Bonus SP:\*\* (.*)/);
            const abilityMatch = f.match(/\*\*Ability:\*\* (.*)/);
            const description = lines.slice(1).filter(l => !l.startsWith('**')).join(' ').trim();
            
            data.flaws.push({
                name,
                bonussp: bonusSPMatch ? bonusSPMatch[1].trim() : "",
                ability: abilityMatch ? abilityMatch[1].trim() : "",
                description
            });
        });
    } else if (section.startsWith('Achievements')) {
        const summaryMatch = section.match(/- (Level \d+:.*)/g);
        if (summaryMatch) {
            data.achievements.levelSummary = summaryMatch.map(s => s.replace('- ', '').trim());
        }
    } else if (section.startsWith('Benefits')) {
        const benefits = section.split(/^### /m).slice(1);
        benefits.forEach(b => {
            const lines = b.trim().split('\n');
            const name = lines[0].trim();
            const categoryMatch = b.match(/\*\*Category:\*\* (.*)/);
            const profMatch = b.match(/\*\*Profession Requirements:\*\* (.*)/);
            const minLevelMatch = b.match(/\*\*Min Level:\*\* (.*)/);
            const xpCostMatch = b.match(/\*\*XP Cost:\*\* (.*)/);
            const description = lines.slice(1).filter(l => !l.startsWith('**')).join(' ').trim();
            
            data.benefits.push({
                name,
                category: categoryMatch ? categoryMatch[1].trim() : "",
                professionRequirements: profMatch ? profMatch[1].trim() : "",
                minlevel: minLevelMatch ? minLevelMatch[1].trim() : "",
                xpcost: xpCostMatch ? xpCostMatch[1].trim() : "",
                description
            });
        });
    }
});

fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
console.log(`Successfully wrote to ${jsonPath}`);
console.log(`Perks: ${data.perks.length}, Flaws: ${data.flaws.length}, Benefits: ${data.benefits.length}`);
