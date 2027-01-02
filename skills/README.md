# ATOM63 skills

Four skills for coding agents that make interfaces: how they look, how they behave, how they move, and a check before anyone sees them.

| Skill | What it does |
| --- | --- |
| [`ui-visual`](ui-visual/SKILL.md) | What comes first on a screen, grouping, spacing, type, colour, every width |
| [`ui-interaction`](ui-interaction/SKILL.md) | Flow, buttons, forms, states, undo, and the words on them |
| [`ui-motion`](ui-motion/SKILL.md) | Whether something should move, both directions, and values that work |
| [`ui-check`](ui-check/SKILL.md) | Use it, measure it, read the code, before anyone else looks |

## Install

Install all four: they send you to each other.

```sh
npx skills add atom63/atom63-tips
```

Update later with `npx skills update`.

## Your own rules

Put them in `~/.agents/house-rules/<skill>.md`, for example `~/.agents/house-rules/ui-motion.md`. The skill reads that file first and it wins, so an update never overwrites what you added.

## Use

Ask for what you want ("make this settings page", "this dropdown feels stiff", "check this screen before I see it") and the agent opens the one that fits. Your own design system and your own words win over anything written here.

## Licence

MIT, like the code of this repository. Some ideas came from other people's skills: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

# ATOM63 skills（中文）

四个给 coding agent 用的界面 skill：长什么样、怎么用、怎么动，以及给人看之前先自查。

| Skill | 管什么 |
| --- | --- |
| [`ui-visual`](ui-visual/SKILL.md) | 一屏里先看什么、分组、间距、字体、颜色、各种宽度 |
| [`ui-interaction`](ui-interaction/SKILL.md) | 流程、按钮、表单、各种状态、撤销，以及上面的文案 |
| [`ui-motion`](ui-motion/SKILL.md) | 该不该动、来回两个方向、可以直接用的数值 |
| [`ui-check`](ui-check/SKILL.md) | 给人看之前，先用一遍、量一遍、读一遍代码 |

四个会互相引用，建议一起装，命令见上面。直接说你要什么就行，中文英文都可以。你自己的 design system 和你说的话，优先于这里写的任何规则。自己的规则写进 `~/.agents/house-rules/<skill>.md`，更新 skill 时不会被覆盖。

MIT 授权。有些想法来自别人的 skill，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
