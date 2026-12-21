/* Générateurs de démonstration (un par type d'item). Sert à développer les interfaces
   avant que les vrais générateurs soient prêts. Identifiants préfixés « demo. ». */
(function () {
  const F = window.FABRIQUE;
  F.register({
    id: 'demo.addition',
    subject: 'maths',
    domain: 'Calcul',
    title: 'Additions (démo)',
    description: 'Additions de deux nombres, en ligne.',
    levels: ['3H', '4H', '5H', '6H'],
    layout: 'grid',
    defaultCount: 12,
    options: [{ id: 'max', label: 'Jusqu’à', type: 'select', choices: [{ value: 20, label: '20' }, { value: 100, label: '100' }], default: 20 }],
    instruction: () => 'Calcule.',
    generate(rng, level, opts) {
      const a = rng.int(1, opts.max - 1), b = rng.int(1, opts.max - a);
      return { type: 'input', kind: 'number', prompt: a + ' + ' + b + ' = ___', answer: String(a + b) };
    },
  });
  F.register({
    id: 'demo.fraction',
    subject: 'maths',
    domain: 'Numération et fractions',
    title: 'Fraction coloriée (démo)',
    description: 'Lire la fraction représentée par un disque.',
    levels: ['5H', '6H', '7H'],
    defaultCount: 6,
    instruction: () => 'Quelle fraction du disque est coloriée ?',
    generate(rng) {
      const d = rng.pick([2, 3, 4, 5, 6, 8]), n = rng.int(1, d - 1);
      let parts = '';
      for (let i = 0; i < d; i++) {
        const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
        const x0 = 60 + 50 * Math.cos(a0), y0 = 60 + 50 * Math.sin(a0), x1 = 60 + 50 * Math.cos(a1), y1 = 60 + 50 * Math.sin(a1);
        parts += '<path d="M60 60 L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A50 50 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" class="' + (i < n ? 'fig-fill' : 'fig-soft') + '" stroke="currentColor" stroke-width="2"/>';
      }
      return { type: 'input', kind: 'fraction', prompt: 'Fraction coloriée : ___', figure: F.svg(120, 120, parts, { label: 'Disque partagé en ' + d + ' parts' }), answer: n + '/' + d };
    },
  });
  F.register({
    id: 'demo.homophones',
    subject: 'francais',
    domain: 'Orthographe',
    title: 'a ou à (démo)',
    description: 'Choisir entre a et à.',
    levels: ['5H', '6H', '7H', '8H'],
    defaultCount: 8,
    instruction: () => 'Choisis le bon mot.',
    generate(rng) {
      const s = rng.pick([
        ['Léa ', 'a', ' un vélo rouge.'], ['Il va ', 'à', ' la piscine.'], ['Mon frère ', 'a', ' perdu sa clé.'],
        ['Nous partons ', 'à', ' Sion demain.'], ['Le chat ', 'a', ' faim.'], ['Elle pense ', 'à', ' ses vacances.'],
      ]);
      const choices = ['a', 'à'];
      return { type: 'choice', prompt: F.esc(s[0]) + '___' + F.esc(s[2]), choices, correct: choices.indexOf(s[1]), solution: s[1] === 'a' ? 'On peut dire « avait » : c’est le verbe avoir.' : 'On ne peut pas dire « avait » : c’est la préposition à.' };
    },
  });
  F.register({
    id: 'demo.sujet',
    subject: 'francais',
    domain: 'Grammaire',
    title: 'Trouver le sujet (démo)',
    description: 'Cliquer sur les mots qui forment le sujet.',
    levels: ['5H', '6H', '7H', '8H'],
    defaultCount: 6,
    instruction: () => 'Souligne le sujet du verbe.',
    generate(rng) {
      const s = rng.pick([
        { t: ['Le', 'petit', 'chien', 'aboie', 'fort', '.'], c: [0, 1, 2] },
        { t: ['Ce', 'matin', ',', 'mes', 'cousins', 'arrivent', '.'], c: [3, 4] },
        { t: ['Les', 'élèves', 'rangent', 'la', 'classe', '.'], c: [0, 1] },
      ]);
      return { type: 'tokens', prompt: 'Souligne le sujet.', tokens: s.t, correct: s.c };
    },
  });
  F.register({
    id: 'demo.ordre',
    subject: 'francais',
    domain: 'Grammaire',
    title: 'Phrases mélangées (démo)',
    description: 'Remettre les mots dans l’ordre.',
    levels: ['3H', '4H', '5H'],
    defaultCount: 4,
    instruction: () => 'Remets les mots dans l’ordre pour former une phrase.',
    generate(rng) {
      const s = rng.pick([['Le', 'chat', 'dort', 'sur', 'le', 'lit', '.'], ['Tom', 'mange', 'une', 'pomme', '.'], ['Il', 'neige', 'sur', 'le', 'village', '.']]);
      return { type: 'order', prompt: 'Remets dans l’ordre.', tokens: s };
    },
  });
})();
