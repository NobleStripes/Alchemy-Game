// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { collections, elements, eras, recipes, starterElementIds } from '../content'
import { learningChallenges } from '../content/challenges'
import { createProgressPersistence, CONFLICT_ERROR, exportProgress, loadProgress, readProgress, MAX_EXPERIMENT_HISTORY, MAX_SAVE_BYTES, parseProgress, saveProgress, type SavedProgress } from './persistence'

const defaults = {
  favoriteIds: [], soundEnabled: true, experimentHistory: [],
  rewardedCollectionIds: [], challengeRecords: [], readHistoricalElementIds: [],
  hideFinalElements: false, collapsedShelves: [],
}

function fresh(): SavedProgress {
  return parseProgress(JSON.stringify({ version: 1, discoveredIds: [] }))!
}

describe('progress persistence', () => {
  it('preserves a 219/277 v7 save and adds production, water power and old-gap reading without rewards', () => {
    const previous: SavedProgress = {
      ...fresh(), discoveredIds: elements.slice(0, 219).map((element) => element.id),
      discoveredRecipeIds: recipes.slice(0, 277).map((recipe) => recipe.id),
      unlockedEraIds: eras.map((era) => era.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      rewardedChallengeEraIds: eras.map((era) => era.id),
      favoriteIds: ['dugout-canoe', 'pottery'], readHistoricalElementIds: ['resin'],
      insightCredits: 1, insightFailureProgress: 3,
      hideFinalElements: true, collapsedShelves: ['bronze-age'],
    }
    const loaded = parseProgress(exportProgress(previous))!
    expect(loaded).toEqual(previous)
    expect(loaded.readHistoricalElementIds).not.toContain('pottery')
    const expanded: SavedProgress = {
      ...loaded, discoveredIds: elements.map((element) => element.id),
      discoveredRecipeIds: recipes.map((recipe) => recipe.id),
      favoriteIds: [...loaded.favoriteIds, 'watermill'],
      readHistoricalElementIds: [
        ...loaded.readHistoricalElementIds,
        'pottery-wheel', 'crucible', 'annealing', 'plumb-line', 'waterwheel', 'watermill',
        'pottery', 'wheel', 'mold', 'quarry', 'crop', 'bread',
      ],
    }
    expect(parseProgress(exportProgress(expanded))).toEqual(expanded)
    expect(expanded.version).toBe(7)
    expect(expanded.rewardedCollectionIds).toEqual(previous.rewardedCollectionIds)
    expect(expanded.rewardedChallengeEraIds).toEqual(previous.rewardedChallengeEraIds)
    expect(expanded.insightCredits).toBe(previous.insightCredits)
    expect(expanded.insightFailureProgress).toBe(previous.insightFailureProgress)
  })

  it('preserves the 215/270 v7 campaign and round-trips watercraft, resin and explicit reading without new rewards', () => {
    const previous: SavedProgress = {
      ...fresh(),
      discoveredIds: elements.slice(0, 215).map((element) => element.id),
      discoveredRecipeIds: recipes.slice(0, 270).map((recipe) => recipe.id),
      unlockedEraIds: eras.map((era) => era.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      rewardedChallengeEraIds: eras.map((era) => era.id),
      challengeRecords: [{ challengeId: 'rainmaker', completed: true, bestAttemptCount: 4 }],
      favoriteIds: ['axe', 'boat'], readHistoricalElementIds: ['axe'],
      insightCredits: 2, insightFailureProgress: 2,
      hideFinalElements: true, collapsedShelves: ['stone-age'],
    }
    const loaded = parseProgress(exportProgress(previous))!
    expect(loaded).toEqual(previous)
    expect(loaded.readHistoricalElementIds).not.toContain('stone-tool')
    const expanded: SavedProgress = {
      ...loaded,
      discoveredIds: elements.map((element) => element.id),
      discoveredRecipeIds: recipes.map((recipe) => recipe.id),
      favoriteIds: [...loaded.favoriteIds, 'dugout-canoe'],
      readHistoricalElementIds: [...loaded.readHistoricalElementIds, 'resin', 'paddle', 'stone-tool', 'cordage', 'net', 'hearth'],
    }
    expect(parseProgress(exportProgress(expanded))).toEqual(expanded)
    expect(expanded.version).toBe(7)
    expect(expanded.rewardedCollectionIds).toEqual(previous.rewardedCollectionIds)
    expect(expanded.rewardedChallengeEraIds).toEqual(previous.rewardedChallengeEraIds)
    expect(expanded.challengeRecords).toEqual(previous.challengeRecords)
    expect(expanded.insightCredits).toBe(previous.insightCredits)
  })

  it('preserves a complete 200-element v7 campaign and round-trips the craft expansion without new rewards', () => {
    const previous: SavedProgress = {
      ...fresh(), discoveredIds: elements.slice(0, 200).map((element) => element.id),
      unlockedEraIds: eras.map((era) => era.id),
      discoveredRecipeIds: recipes.slice(0, 243).map((recipe) => recipe.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      rewardedChallengeEraIds: eras.map((era) => era.id),
      favoriteIds: ['kiln', 'tin-ore'], readHistoricalElementIds: ['tin', 'brick'],
      hideFinalElements: true, collapsedShelves: ['stone-age'],
    }
    expect(parseProgress(exportProgress(previous))).toEqual(previous)
    const expanded: SavedProgress = {
      ...previous, discoveredIds: elements.map((element) => element.id),
      discoveredRecipeIds: recipes.map((recipe) => recipe.id),
      favoriteIds: [...previous.favoriteIds, 'sealed-tablet', 'water-screw'],
      readHistoricalElementIds: [...previous.readHistoricalElementIds, 'sealed-tablet', 'weight-standard', 'wax-tablet'],
    }
    expect(parseProgress(exportProgress(expanded))).toEqual(expanded)
    expect(expanded.version).toBe(7)
    expect(expanded.rewardedCollectionIds).toEqual(previous.rewardedCollectionIds)
    expect(expanded.rewardedChallengeEraIds).toEqual(previous.rewardedChallengeEraIds)
  })

  it('preserves a complete pre-foundations v7 campaign and round-trips new formulas and reading', () => {
    const previous = {
      ...fresh(), discoveredIds: elements.slice(0, 194).map((element) => element.id),
      unlockedEraIds: eras.map((era) => era.id),
      discoveredRecipeIds: recipes.slice(0, 232).map((recipe) => recipe.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      rewardedChallengeEraIds: eras.map((era) => era.id),
      challengeRecords: [{ challengeId: 'rainmaker', completed: true, bestAttemptCount: 4 }],
      favoriteIds: ['fibre', 'brick'], readHistoricalElementIds: ['metal'],
      hideFinalElements: true, collapsedShelves: ['stone-age', 'bronze-age'],
    }
    const loaded = parseProgress(exportProgress(previous))!
    expect(loaded).toEqual(previous)
    const expanded = {
      ...loaded, discoveredIds: elements.map((element) => element.id),
      discoveredRecipeIds: recipes.map((recipe) => recipe.id),
      favoriteIds: [...loaded.favoriteIds, 'spindle', 'kiln'],
      readHistoricalElementIds: [...loaded.readHistoricalElementIds, 'yarn', 'fibre', 'brick', 'tin-ore'],
    }
    expect(parseProgress(exportProgress(expanded))).toEqual(expanded)
    expect(expanded.version).toBe(7)
    expect(expanded.rewardedCollectionIds).toEqual(previous.rewardedCollectionIds)
  })

  it('adds natural-resource reading to an existing v7 save without replacing formulas, stars or preferences', () => {
    const resourceIds = ['salt', 'bone', 'tree', 'timber', 'soil', 'mud', 'sea', 'steam', 'mist', 'cloud', 'rain', 'lightning']
    const routes = recipes.filter((recipe) => resourceIds.includes(recipe.result))
    const previous = {
      ...fresh(),
      discoveredIds: elements.map((element) => element.id),
      unlockedEraIds: eras.map((era) => era.id),
      discoveredRecipeIds: routes.map((recipe) => recipe.id),
      favoriteIds: ['salt', 'bone', 'timber'],
      readHistoricalElementIds: ['tide'],
      hideFinalElements: true, collapsedShelves: ['first-light', 'stone-age'],
      challengeRecords: [{ challengeId: 'rainmaker', completed: true, bestAttemptCount: 4 }],
    }
    const loaded = parseProgress(exportProgress(previous))!
    expect(loaded).toMatchObject(previous)
    const read = parseProgress(exportProgress({
      ...loaded, readHistoricalElementIds: ['tide', ...resourceIds],
    }))!
    expect(read).toEqual({ ...loaded, readHistoricalElementIds: ['tide', ...resourceIds] })
    expect(read.version).toBe(7)
  })

  it('round-trips old and additive landmark/challenge receipts together without changing v7 or preferences', () => {
    const challengeRecords = [
      { challengeId: 'rainmaker', completed: true, bestAttemptCount: 4 },
      ...learningChallenges.map((challenge) => ({
        challengeId: challenge.id, completed: true, bestAttemptCount: challenge.minimumAttempts,
      })),
    ]
    const progress = {
      ...fresh(), discoveredIds: elements.map((element) => element.id),
      unlockedEraIds: eras.map((era) => era.id),
      discoveredRecipeIds: recipes.map((recipe) => recipe.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      rewardedChallengeEraIds: eras.map((era) => era.id),
      challengeRecords, favoriteIds: ['agora', 'aqueduct'], readHistoricalElementIds: ['library'],
      hideFinalElements: true, collapsedShelves: ['stone-age', 'classical-antiquity'],
    }
    expect(parseProgress(exportProgress(progress))).toMatchObject(progress)
    expect(parseProgress(exportProgress(progress))?.version).toBe(7)
  })

  it('round-trips regional discoveries with earlier formulas, favorites and reading without a v7 change', () => {
    const recipeIds = ['public-persuasion', 'recorded-rule', 'delegated-rule', 'authorized-envoys', 'overland-caravans', 'encountered-ideas']
    const recorded = recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)!)
    const ids = recorded.map((recipe) => recipe.result)
    const restored = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: [...new Set([...starterElementIds, ...recorded.flatMap((recipe) => [...recipe.inputs, recipe.result])])],
      discoveredRecipeIds: recipeIds, favoriteIds: ids, readHistoricalElementIds: ids,
      hideFinalElements: true, collapsedShelves: ['bronze-age', 'classical-antiquity'],
    }))!
    expect(restored).toMatchObject({
      version: 7, discoveredRecipeIds: recipeIds, favoriteIds: ids, readHistoricalElementIds: ids,
      hideFinalElements: true, collapsedShelves: ['bronze-age', 'classical-antiquity'],
    })
    expect(parseProgress(exportProgress(restored))).toEqual(restored)
  })

  it('retains earlier scholarship and new discoveries, recorded formulas, favorites and reading in v7', () => {
    const recipeIds = ['written-marks', 'bound-scroll', 'city-of-texts', 'public-persuasion', 'remembered-past', 'reasoned-maps', 'interpreted-text']
    const recorded = recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)!)
    const ids = recorded.map((recipe) => recipe.result)
    const restored = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: [...new Set([...starterElementIds, ...recorded.flatMap((recipe) => [...recipe.inputs, recipe.result])])],
      discoveredRecipeIds: recipeIds, favoriteIds: ids, readHistoricalElementIds: ids,
      hideFinalElements: true, collapsedShelves: ['bronze-age', 'classical-antiquity'],
    }))!
    expect(restored).toMatchObject({
      version: 7, discoveredRecipeIds: recipeIds, favoriteIds: ids, readHistoricalElementIds: ids,
      hideFinalElements: true, collapsedShelves: ['bronze-age', 'classical-antiquity'],
    })
    expect(parseProgress(exportProgress(restored))).toEqual(restored)
  })

  it('preserves reused and new commerce formulas, favorites and reading together in version 7', () => {
    const recipeIds = ['authorized-coins', 'coin-workshop', 'amphora-voyage', 'connected-merchants', 'regulated-cargo']
    const recorded = recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)!)
    const ids = recorded.map((recipe) => recipe.result)
    const restored = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: [...new Set([...starterElementIds, ...recorded.flatMap((recipe) => [...recipe.inputs, recipe.result])])],
      discoveredRecipeIds: recipeIds,
      favoriteIds: ids, readHistoricalElementIds: ids,
      hideFinalElements: true, collapsedShelves: ['classical-antiquity'],
    }))!
    expect(restored).toMatchObject({
      version: 7, discoveredRecipeIds: recipeIds, favoriteIds: ids, readHistoricalElementIds: ids,
      hideFinalElements: true, collapsedShelves: ['classical-antiquity'],
    })
    expect(parseProgress(exportProgress(restored))).toEqual(restored)
  })

  it('round-trips engineering discoveries, formulas, stars, reading and existing shelf preferences in v7', () => {
    const routes = recipes.slice(216, 222)
    const old = fresh()
    const progress = parseProgress(JSON.stringify({
      ...old,
      discoveredIds: [...new Set([...old.discoveredIds, ...routes.flatMap((recipe) => [...recipe.inputs, recipe.result])])],
      discoveredRecipeIds: routes.map((recipe) => recipe.id),
      favoriteIds: routes.map((recipe) => recipe.result),
      readHistoricalElementIds: routes.map((recipe) => recipe.result),
      hideFinalElements: true, collapsedShelves: ['stone-age'],
    }))!
    expect(progress.version).toBe(7)
    expect(progress.discoveredRecipeIds).toEqual(routes.map((recipe) => recipe.id))
    expect(progress.favoriteIds).toEqual(routes.map((recipe) => recipe.result))
    expect(progress.readHistoricalElementIds).toEqual(routes.map((recipe) => recipe.result))
    expect(progress).toMatchObject({ hideFinalElements: true, collapsedShelves: ['stone-age'] })
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it.each([1, 2, 3, 4, 5, 6, 7])('defaults missing shelf preferences in version %s without losing progress', (version) => {
    const { hideFinalElements, collapsedShelves, ...legacy } = fresh()
    expect(hideFinalElements).toBe(false)
    expect(collapsedShelves).toEqual([])
    const restored = parseProgress(JSON.stringify({ ...legacy, version, hintCredits: 3 }))!
    expect(restored).toMatchObject({ version: 7, hideFinalElements: false, collapsedShelves: [] })
    expect(restored.discoveredIds).toEqual(starterElementIds)
  })

  it('normalizes and round-trips shelf preferences with canonical era IDs', () => {
    const restored = parseProgress(JSON.stringify({
      ...fresh(), hideFinalElements: true,
      collapsedShelves: ['first-light', 'first-light', 'stone-age', 'origins', 'stone_age', 'missing'],
    }))!
    expect(restored.collapsedShelves).toEqual(['first-light', 'stone-age'])
    expect(parseProgress(exportProgress(restored))).toEqual(restored)
  })

  it.each([
    { hideFinalElements: 'yes' }, { hideFinalElements: null },
    { collapsedShelves: null }, { collapsedShelves: [7] },
  ])('rejects malformed preference values instead of silently discarding them: %j', (values) => {
    expect(parseProgress(JSON.stringify({ ...fresh(), ...values }))).toBeNull()
  })
  it.each([...starterElementIds, 'rotary-quern', 'lathe', 'alphabet', 'citizenship', 'mathematical-astronomy', 'clinical-observation', 'logic', 'natural-classification'])('round-trips %s discovery and explicit reading without a version bump', (id) => {
    const progress = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: [...new Set([...starterElementIds, id])],
      readHistoricalElementIds: [id],
    }))!
    expect(progress.version).toBe(7)
    expect(progress.discoveredIds).toContain(id)
    expect(progress.readHistoricalElementIds).toEqual([id])
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it('preserves the four new discoveries, recorded formulas and starred elements in version 7 saves', () => {
    const recipeIds = ['fossilized-remains', 'avian-lineage', 'transport-amphora', 'calcined-lime']
    const recordedRecipes = recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)!)
    const discoveredIds = [...new Set([
      ...starterElementIds,
      ...recordedRecipes.flatMap((recipe) => [...recipe.inputs, recipe.result]),
    ])]
    const progress = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds,
      discoveredRecipeIds: recipeIds,
      favoriteIds: ['fossil', 'bird', 'amphora', 'quicklime'],
      experimentHistory: recordedRecipes.map((recipe, index) => ({
        id: index + 1,
        inputs: recipe.inputs,
        outcome: 'discovery',
        resultId: recipe.result,
        recipeId: recipe.id,
      })),
    }))!

    expect(progress.version).toBe(7)
    expect(progress.discoveredRecipeIds).toEqual(recipeIds)
    expect(progress.favoriteIds).toEqual(['fossil', 'bird', 'amphora', 'quicklime'])
    expect(progress.experimentHistory.map((entry) => [entry.inputs, entry.resultId]))
      .toEqual(recordedRecipes.map((recipe) => [recipe.inputs, recipe.result]))
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it.each([1, 2, 3, 4, 5, 6, 7])('reconciles the Age V gate for fresh and completed v%s saves without inventing new discoveries', (version) => {
    const landmarks = eras[4].unlockRequires
    const base = { ...fresh(), version, hintCredits: 2, insightCredits: 2 }
    const empty = parseProgress(JSON.stringify(base))!
    expect(empty.discoveredIds).toEqual(starterElementIds)
    expect(empty.unlockedEraIds).toEqual(['first-light'])
    expect(empty.activeEraId).toBe('first-light')
    for (const missing of landmarks) {
      const partial = parseProgress(JSON.stringify({
        ...base, discoveredIds: landmarks.filter((id) => id !== missing),
      }))!
      expect(partial.unlockedEraIds).not.toContain('classical-antiquity')
    }
    const completed = parseProgress(JSON.stringify({
      ...base, discoveredIds: landmarks, activeEraId: 'iron-age',
    }))!
    expect(completed.version).toBe(7)
    expect(completed.unlockedEraIds).toContain('classical-antiquity')
    expect(completed.discoveredIds).toEqual(expect.arrayContaining(landmarks))
    expect(completed.discoveredIds.some((id) =>
      elements.find((element) => element.id === id)?.era === 'classical-antiquity',
    )).toBe(false)
    expect(completed.discoveredRecipeIds).toEqual([])
    expect(completed.experimentHistory).toEqual([])
    expect(completed.rewardedChallengeEraIds).not.toContain('classical-antiquity')
    expect(parseProgress(exportProgress(completed))).toEqual(completed)
  })

  it('unlocks Classical Antiquity only after every Iron landmark in v7 saves and preserves new formulas', () => {
    const ironLandmarks = ['iron', 'iron-tool', 'road', 'market']
    const partial = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: ironLandmarks.slice(0, -1),
    }))!
    expect(partial.version).toBe(7)
    expect(partial.unlockedEraIds).not.toContain('classical-antiquity')

    const gateComplete = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: ironLandmarks,
      activeEraId: 'iron-age',
    }))!
    expect(gateComplete.unlockedEraIds).toContain('classical-antiquity')
    expect(gateComplete.version).toBe(7)

    const recipeIds = [
      'athenian-agora', 'recorded-academy', 'lyceum-studies', 'attentive-cloud',
      'nature-and-record', 'archived-fossil', 'examined-remains',
    ]
    const recordedRecipes = recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)!)
    const progress = parseProgress(JSON.stringify({
      ...fresh(),
      discoveredIds: [...new Set([
        ...ironLandmarks,
        ...recordedRecipes.flatMap((recipe) => [...recipe.inputs, recipe.result]),
      ])],
      discoveredRecipeIds: recipeIds,
      favoriteIds: ['agora', 'academy', 'lyceum', 'observation', 'natural-philosophy', 'fossil-collection', 'fossil-inquiry'],
      experimentHistory: recordedRecipes.map((recipe, index) => ({
        id: index + 1,
        inputs: recipe.inputs,
        outcome: 'discovery',
        resultId: recipe.result,
        recipeId: recipe.id,
      })),
    }))!

    expect(progress.version).toBe(7)
    expect(progress.unlockedEraIds).toContain('classical-antiquity')
    expect(progress.discoveredRecipeIds).toEqual(recipeIds)
    expect(progress.favoriteIds).toEqual([
      'agora', 'academy', 'lyceum', 'observation',
      'natural-philosophy', 'fossil-collection', 'fossil-inquiry',
    ])
    expect(progress.experimentHistory.map((entry) => entry.recipeId)).toEqual(recipeIds)
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it('opens Age V from a pre-expansion v7 save without losing formulas, favorites, or rewards', () => {
    const older = {
      ...fresh(),
      discoveredIds: elements.slice(0, 158).map((element) => element.id),
      discoveredRecipeIds: recipes.slice(0, 194).map((recipe) => recipe.id),
      unlockedEraIds: eras.slice(0, 4).map((era) => era.id),
      activeEraId: 'iron-age',
      favoriteIds: ['bird', 'fossil', 'scroll', 'aqueduct'],
      rewardedCollectionIds: collections.slice(0, 6).map((collection) => collection.id),
      readHistoricalElementIds: ['bird', 'fossil'],
    }
    const progress = parseProgress(JSON.stringify(older))!
    expect(progress.version).toBe(7)
    expect(progress.unlockedEraIds).toEqual(eras.map((era) => era.id))
    expect(progress.activeEraId).toBe('iron-age')
    expect(progress.discoveredIds).toEqual(older.discoveredIds)
    expect(progress.discoveredRecipeIds).toEqual(older.discoveredRecipeIds)
    expect(progress.favoriteIds).toEqual(older.favoriteIds)
    expect(progress.rewardedCollectionIds).toEqual(older.rewardedCollectionIds)
    expect(progress.readHistoricalElementIds).toEqual(older.readHistoricalElementIds)
    expect(progress.insightCredits).toBe(older.insightCredits)
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it('preserves a completed four-age Phase 8 v7 campaign when exposing Age V', () => {
    const earlierElements = elements.filter((element) => element.era !== 'classical-antiquity')
    const earlierIds = new Set(earlierElements.map((element) => element.id))
    const earlierEraIds = eras.slice(0, 4).map((era) => era.id)
    const older = {
      ...fresh(),
      discoveredIds: earlierElements.map((element) => element.id),
      discoveredRecipeIds: recipes.filter((recipe) =>
        earlierIds.has(recipe.result) && recipe.inputs.every((id) => earlierIds.has(id)),
      ).map((recipe) => recipe.id),
      unlockedEraIds: earlierEraIds,
      rewardedChallengeEraIds: earlierEraIds,
      activeEraId: 'iron-age',
      favoriteIds: ['bird', 'fossil'],
      readHistoricalElementIds: ['bird', 'fossil'],
      rewardedCollectionIds: ['stormwatch', 'harvest-table', 'ironworkers'],
      challengeRecords: [{ challengeId: 'rainmaker', completed: true, bestAttemptCount: 4 }],
    }
    const progress = parseProgress(JSON.stringify(older))!
    expect(progress).toEqual({
      ...older, unlockedEraIds: eras.map((era) => era.id),
    })
    expect(progress.discoveredIds.some((id) => !earlierIds.has(id))).toBe(false)
    expect(progress.rewardedChallengeEraIds).not.toContain('classical-antiquity')
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it('round-trips expansion formulas and favorites while retaining earlier routes in v7 saves', () => {
    const recordedRecipes = recipes.slice(194)
    const progress = parseProgress(JSON.stringify({
      ...fresh(),
      activeEraId: 'classical-antiquity',
      discoveredIds: elements.map((element) => element.id),
      discoveredRecipeIds: ['athenian-agora', 'nature-and-record', ...recordedRecipes.map((recipe) => recipe.id)],
      favoriteIds: elements.slice(158).map((element) => element.id),
      experimentHistory: recordedRecipes.map((recipe, index) => ({
        id: index + 1,
        inputs: recipe.inputs,
        outcome: 'discovery',
        resultId: recipe.result,
        recipeId: recipe.id,
      })),
    }))!
    expect(progress.version).toBe(7)
    expect(progress.activeEraId).toBe('classical-antiquity')
    expect(progress.discoveredRecipeIds).toEqual([
      'athenian-agora', 'nature-and-record', ...recordedRecipes.map((recipe) => recipe.id),
    ])
    expect(progress.favoriteIds).toEqual(elements.slice(158).map((element) => element.id))
    expect(progress.discoveredRecipeIds).toContain('civic-membership')
    expect(progress.favoriteIds).toContain('citizenship')
    expect(progress.experimentHistory.map((entry) => entry.recipeId))
      .toEqual(recordedRecipes.slice(-MAX_EXPERIMENT_HISTORY).map((recipe) => recipe.id))
    expect(parseProgress(exportProgress(progress))).toEqual(progress)
  })

  it('retains earlier completion contracts and round-trips new optional objectives without a migration', () => {
    const earlier = {
      ...fresh(),
      discoveredIds: elements.slice(0, 158).map((element) => element.id),
      discoveredRecipeIds: recipes.slice(0, 194).map((recipe) => recipe.id),
      rewardedChallengeEraIds: eras.map((era) => era.id),
      rewardedCollectionIds: collections.slice(0, 6).map((collection) => collection.id),
      challengeRecords: learningChallenges.slice(0, 3).map((challenge) => ({
        challengeId: challenge.id, completed: true, bestAttemptCount: challenge.minimumAttempts,
      })),
      insightCredits: 2,
      activeEraId: 'classical-antiquity',
    }
    const loaded = parseProgress(JSON.stringify(earlier))!
    expect(loaded.rewardedChallengeEraIds).toEqual(earlier.rewardedChallengeEraIds)
    expect(loaded.rewardedCollectionIds).toEqual(earlier.rewardedCollectionIds)
    expect(loaded.challengeRecords).toEqual(earlier.challengeRecords)
    expect(loaded.insightCredits).toBe(2)
    const completed = parseProgress(JSON.stringify({
      ...loaded,
      discoveredIds: elements.map((element) => element.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      challengeRecords: learningChallenges.map((challenge) => ({
        challengeId: challenge.id, completed: true, bestAttemptCount: challenge.minimumAttempts,
      })),
      readHistoricalElementIds: ['library', 'geometry', 'aqueduct', 'bird-inquiry'],
    }))!
    expect(completed.version).toBe(7)
    expect(completed.rewardedCollectionIds).toHaveLength(collections.length)
    expect(completed.challengeRecords).toHaveLength(learningChallenges.length)
    expect(completed.readHistoricalElementIds).toEqual(['library', 'geometry', 'aqueduct', 'bird-inquiry'])
    expect(parseProgress(exportProgress(completed))).toEqual(completed)
  })

  it('defaults older v7 saves to unread and only retains discovered researched reading markers', () => {
    const progress = fresh()
    const { readHistoricalElementIds, ...older } = progress
    expect(readHistoricalElementIds).toEqual([])
    expect(parseProgress(JSON.stringify(older))?.readHistoricalElementIds).toEqual([])
    const normalized = parseProgress(JSON.stringify({
      ...progress,
      discoveredIds: [...starterElementIds, 'metal', 'heat'],
      readHistoricalElementIds: ['metal', 'metal', 'writing', 'ember', 'heat', 'missing'],
    }))!
    expect(normalized.readHistoricalElementIds).toEqual(['metal', 'ember'])
    expect(parseProgress(exportProgress(normalized))).toEqual(normalized)
    expect(parseProgress(JSON.stringify({ ...progress, readHistoricalElementIds: 'metal' }))).toBeNull()
  })

  it.each(learningChallenges)('round-trips $name records and rejects impossible scores', (challenge) => {
    const record = { challengeId: challenge.id, completed: true, bestAttemptCount: challenge.minimumAttempts }
    const progress = { ...fresh(), challengeRecords: [record] }
    expect(parseProgress(exportProgress(progress))?.challengeRecords).toEqual([record])
    expect(parseProgress(JSON.stringify({
      ...progress, challengeRecords: [{ ...record, bestAttemptCount: challenge.minimumAttempts - 1 }],
    }))).toBeNull()
  })

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    window.localStorage.clear()
  })

  it('distinguishes missing, invalid, loaded and unreadable saves without writing', () => {
    const writes = vi.spyOn(Storage.prototype, 'setItem')
    expect(readProgress()).toEqual({ status: 'missing', raw: null })
    for (const raw of ['', '{', JSON.stringify({ version: 99 })]) {
      window.localStorage.setItem('unwritten-atlas-progress', raw)
      writes.mockClear()
      expect(readProgress()).toEqual({ status: 'failed', reason: 'invalid' })
      expect(window.localStorage.getItem('unwritten-atlas-progress')).toBe(raw)
      expect(writes).not.toHaveBeenCalled()
    }
    const raw = exportProgress(fresh())
    window.localStorage.setItem('unwritten-atlas-progress', raw)
    expect(readProgress()).toEqual({ status: 'loaded', raw, progress: fresh() })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
    expect(readProgress()).toEqual({ status: 'failed', reason: 'unavailable' })
  })

  it('serializes competing tabs and refuses a stale queued snapshot', async () => {
    const callbacks: Array<() => void> = []
    vi.stubGlobal('navigator', { locks: { request: vi.fn((_name, _options, callback) =>
      new Promise((resolve) => { callbacks.push(() => resolve(callback())) })) } })
    const first = createProgressPersistence()
    const second = createProgressPersistence()
    const firstProgress = { ...fresh(), favoriteIds: ['ember'] }
    const secondProgress = { ...fresh(), soundEnabled: false }
    const firstWrite = first.write(firstProgress)
    const secondWrite = second.write(secondProgress)
    callbacks.shift()!()
    expect(await firstWrite).toBe(true)
    const original = localStorage.getItem('unwritten-atlas-progress')
    const writes = vi.spyOn(Storage.prototype, 'setItem')
    callbacks.shift()!()
    expect(await secondWrite).toBe(false)
    expect(second.error).toBe(CONFLICT_ERROR)
    expect(localStorage.getItem('unwritten-atlas-progress')).toBe(original)
    expect(writes).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('adopts external saves only when clean and ignores delayed unchanged events', () => {
    const clean = createProgressPersistence()
    const dirty = createProgressPersistence()
    const progress = { ...fresh(), favoriteIds: ['ember'] }
    saveProgress(progress)
    expect(clean.synchronize(fresh())).toEqual(progress)
    expect(clean.synchronize(progress)).toBeNull()
    expect(dirty.synchronize({ ...fresh(), soundEnabled: false })).toBeNull()
    expect(dirty.error).toBe(CONFLICT_ERROR)
    localStorage.removeItem('unwritten-atlas-progress')
    expect(clean.synchronize(progress)).toEqual(fresh())
    expect(dirty.synchronize(fresh())).toBeNull()
    expect(dirty.error).toBe(CONFLICT_ERROR)
  })

  it('blocks saving without Web Locks rather than using unsafe writes', async () => {
    vi.stubGlobal('navigator', {})
    const persistence = createProgressPersistence()
    const writes = vi.spyOn(Storage.prototype, 'setItem')
    expect(await persistence.write(fresh())).toBe(false)
    expect(persistence.error).toContain('Safe saving is unavailable')
    expect(writes).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('latches lock rejection and preserves the original save', async () => {
    const original = exportProgress(fresh())
    localStorage.setItem('unwritten-atlas-progress', original)
    vi.stubGlobal('navigator', { locks: { request: () => Promise.reject(new Error('denied')) } })
    const persistence = createProgressPersistence()
    expect(await persistence.write({ ...fresh(), soundEnabled: false })).toBe(false)
    expect(persistence.error).toContain('Safe saving is unavailable')
    expect(localStorage.getItem('unwritten-atlas-progress')).toBe(original)
    expect(persistence.synchronize(fresh())).toBeNull()
    vi.unstubAllGlobals()
  })

  it('migrates version 1 element progress without inventing recipe history', () => {
    window.localStorage.setItem(
      'unwritten-atlas-progress',
      JSON.stringify({ version: 1, discoveredIds: ['ember', 'steam'] }),
    )

    expect(loadProgress()).toEqual({
      ...defaults,
      version: 7,
      discoveredIds: [...starterElementIds, 'steam'],
      discoveredRecipeIds: [],
      insightCredits: 3,
      insightFailureProgress: 0,
      rewardedChallengeEraIds: [],
      revealedHintRecipeIds: [],
      failedPairKeys: [],
      unlockedEraIds: ['first-light'],
      activeEraId: 'first-light',
    })
  })

  it('migrates version 2 progress with fresh hint credits', () => {
    window.localStorage.setItem(
      'unwritten-atlas-progress',
      JSON.stringify({
        version: 2,
        discoveredIds: ['ember', 'steam'],
        discoveredRecipeIds: ['first-vapor'],
      }),
    )

    expect(loadProgress()).toEqual({
      ...defaults,
      version: 7,
      discoveredIds: [...starterElementIds, 'steam'],
      discoveredRecipeIds: ['first-vapor'],
      insightCredits: 3,
      insightFailureProgress: 0,
      rewardedChallengeEraIds: [],
      revealedHintRecipeIds: [],
      failedPairKeys: [],
      unlockedEraIds: ['first-light'],
      activeEraId: 'first-light',
    })
  })

  it('migrates version 3 progress without failed pair history', () => {
    window.localStorage.setItem(
      'unwritten-atlas-progress',
      JSON.stringify({
        version: 3,
        discoveredIds: ['ember', 'steam'],
        discoveredRecipeIds: ['first-vapor'],
        hintCredits: 2,
        revealedHintRecipeIds: ['concentrated-flame'],
      }),
    )

    expect(loadProgress()).toEqual({
      ...defaults,
      version: 7,
      discoveredIds: [...starterElementIds, 'steam'],
      discoveredRecipeIds: ['first-vapor'],
      insightCredits: 2,
      insightFailureProgress: 0,
      rewardedChallengeEraIds: [],
      revealedHintRecipeIds: ['concentrated-flame'],
      failedPairKeys: [],
      unlockedEraIds: ['first-light'],
      activeEraId: 'first-light',
    })
  })

  it('migrates version 4 progress into Origins', () => {
    window.localStorage.setItem(
      'unwritten-atlas-progress',
      JSON.stringify({
        version: 4,
        discoveredIds: ['ember', 'steam'],
        discoveredRecipeIds: ['first-vapor'],
        hintCredits: 2,
        revealedHintRecipeIds: [],
        failedPairKeys: ['gale::tide'],
      }),
    )

    expect(loadProgress()).toEqual({
      ...defaults,
      version: 7,
      discoveredIds: [...starterElementIds, 'steam'],
      discoveredRecipeIds: ['first-vapor'],
      insightCredits: 2,
      insightFailureProgress: 0,
      rewardedChallengeEraIds: [],
      revealedHintRecipeIds: [],
      failedPairKeys: ['gale::tide'],
      unlockedEraIds: ['first-light'],
      activeEraId: 'first-light',
    })
  })

  it('drops failed pairs that are valid in the current recipe graph', () => {
    window.localStorage.setItem(
      'unwritten-atlas-progress',
      JSON.stringify({
        version: 4,
        discoveredIds: ['ember', 'land', 'stone'],
        discoveredRecipeIds: [],
        hintCredits: 3,
        revealedHintRecipeIds: [],
        failedPairKeys: ['land::stone', 'gale::tide'],
      }),
    )

    expect(loadProgress()?.failedPairKeys).toEqual(['gale::tide'])
  })

  it('clears newly valid failed pairs while preserving historical attempts and earned rewards', () => {
    const progress: SavedProgress = {
      ...fresh(),
      discoveredIds: [...starterElementIds, 'sea', 'wind'],
      failedPairKeys: ['sea::wind', 'gale::tide'],
      experimentHistory: [{ id: 1, inputs: ['sea', 'wind'], outcome: 'no-reaction' }],
      rewardedChallengeEraIds: ['first-light'],
      rewardedCollectionIds: ['stormwatch'],
      insightCredits: 1,
    }
    expect(parseProgress(JSON.stringify(progress))).toEqual({
      ...progress,
      failedPairKeys: ['gale::tide'],
    })
  })

  it('preserves renamed discoveries, original formulas, history and rewards after the historical review', () => {
    const progress: SavedProgress = {
      ...fresh(),
      discoveredIds: elements.map((element) => element.id),
      discoveredRecipeIds: recipes.slice(0, 175).map((recipe) => recipe.id),
      unlockedEraIds: eras.map((era) => era.id),
      activeEraId: 'stone-age',
      favoriteIds: ['compass', 'lens', 'nation', 'quill', 'plow', 'brick', 'magnet'],
      experimentHistory: [
        { id: 1, inputs: ['metal', 'gale'], outcome: 'discovery', resultId: 'compass', recipeId: 'north-memory' },
        { id: 2, inputs: ['glass', 'tool'], outcome: 'discovery', resultId: 'lens', recipeId: 'ground-glass' },
        { id: 3, inputs: ['city', 'city'], outcome: 'discovery', resultId: 'nation', recipeId: 'joined-cities' },
        { id: 4, inputs: ['animal', 'scribe'], outcome: 'discovery', resultId: 'quill', recipeId: 'scribe-quill' },
        { id: 5, inputs: ['bronze-tool', 'field'], outcome: 'discovery', resultId: 'plow', recipeId: 'field-plow' },
      ],
      rewardedChallengeEraIds: eras.map((era) => era.id),
      rewardedCollectionIds: collections.map((collection) => collection.id),
      insightCredits: 1,
    }
    expect(parseProgress(JSON.stringify(progress))).toEqual(progress)
  })

  it.each([
    ['nation', 'bronze-age', 'copper-ore'],
    ['lens', 'iron-age', 'iron-ore'],
  ])('reconciles an old Stone Age %s discovery without removing progress or replaying rewards', (id, eraId, grantId) => {
    const progress: SavedProgress = {
      ...fresh(),
      discoveredIds: [...starterElementIds, 'human', id],
      unlockedEraIds: ['first-light', 'stone-age'],
      activeEraId: 'stone-age',
      favoriteIds: [id],
      insightCredits: 1,
      rewardedChallengeEraIds: ['first-light', 'stone-age'],
      rewardedCollectionIds: ['stormwatch'],
    }
    const loaded = parseProgress(JSON.stringify(progress))!
    expect(loaded.discoveredIds).toEqual([...progress.discoveredIds, grantId])
    expect(loaded.unlockedEraIds).toEqual([...progress.unlockedEraIds, eraId])
    expect(loaded.activeEraId).toBe('stone-age')
    expect(loaded.favoriteIds).toEqual([id])
    expect(loaded.insightCredits).toBe(1)
    expect(loaded.rewardedChallengeEraIds).toEqual(progress.rewardedChallengeEraIds)
    expect(loaded.rewardedCollectionIds).toEqual(progress.rewardedCollectionIds)
    expect(parseProgress(JSON.stringify(loaded))).toEqual(loaded)
  })

  it('migrates version 5 credits and open leads into Insights', () => {
    window.localStorage.setItem(
      'unwritten-atlas-progress',
      JSON.stringify({
        version: 5,
        discoveredIds: ['ember', 'steam'],
        discoveredRecipeIds: ['first-vapor'],
        hintCredits: 2,
        revealedHintRecipeIds: ['concentrated-flame'],
        failedPairKeys: ['gale::tide'],
        unlockedEraIds: ['first-light'],
        activeEraId: 'first-light',
      }),
    )

    expect(loadProgress()).toMatchObject({
      version: 7,
      insightCredits: 2,
      insightFailureProgress: 0,
      revealedHintRecipeIds: ['concentrated-flame'],
    })
  })

  it('writes version 7 Insight, failure, and era state with legacy input defaults', () => {
    expect(
      saveProgress({
        discoveredIds: ['ember', 'steam'],
        discoveredRecipeIds: ['first-vapor'],
        insightCredits: 2,
        insightFailureProgress: 4,
        rewardedChallengeEraIds: ['first-light'],
        revealedHintRecipeIds: ['concentrated-flame'],
        failedPairKeys: ['gale::tide'],
        unlockedEraIds: ['first-light', 'stone-age'],
        activeEraId: 'stone-age',
      }),
    ).toBe(true)
    expect(loadProgress()).toEqual({
      ...defaults,
      version: 7,
      discoveredIds: [...starterElementIds, 'steam', 'human'],
      discoveredRecipeIds: ['first-vapor'],
      insightCredits: 2,
      insightFailureProgress: 4,
      rewardedChallengeEraIds: ['first-light'],
      revealedHintRecipeIds: ['concentrated-flame'],
      failedPairKeys: ['gale::tide'],
      unlockedEraIds: ['first-light', 'stone-age'],
      activeEraId: 'stone-age',
    })
  })

  it('migrates version 6 and clamps legacy credits without inventing history', () => {
    const progress = { ...fresh(), version: 6, insightCredits: 99 }
    expect(parseProgress(JSON.stringify(progress))).toEqual({ ...fresh(), insightCredits: 3 })
    expect(parseProgress(JSON.stringify({ ...progress, version: 5, hintCredits: 99 }))).toEqual(fresh())
  })

  it('round trips every v7 field and serializes no actions or transient state', () => {
    const progress: SavedProgress = {
      ...fresh(), discoveredIds: [...starterElementIds, 'steam'],
      discoveredRecipeIds: ['first-vapor'], favoriteIds: ['steam'], soundEnabled: false,
      experimentHistory: [{ id: 8, inputs: ['ember', 'tide'], outcome: 'discovery', resultId: 'steam', recipeId: 'first-vapor' }],
      challengeRecords: [{ challengeId: 'rainmaker', completed: true, bestAttemptCount: 4 }],
    }
    const serialized = exportProgress({ ...progress, firstSlotId: 'ember', action: 'transient' } as SavedProgress)
    expect(JSON.parse(serialized)).toEqual(progress)
    expect(parseProgress(serialized)).toEqual(progress)
    expect(saveProgress(progress)).toBe(true)
    expect(loadProgress()).toEqual(progress)
  })

  it.each([
    '{', 'null', '{}', JSON.stringify({ version: 8, discoveredIds: [] }),
    JSON.stringify({ version: 0, discoveredIds: [] }),
    JSON.stringify({ version: 1, discoveredIds: [1] }),
  ])('rejects malformed or unsupported saves: %s', (raw) => {
    expect(parseProgress(raw)).toBeNull()
  })

  it('rejects malformed v7 fields and out-of-range values', () => {
    for (const patch of [
      { favoriteIds: null }, { soundEnabled: 'true' }, { insightCredits: 4 },
      { insightFailureProgress: 5 }, { experimentHistory: [{ id: 1, inputs: ['ember'], outcome: 'known' }] },
      { challengeRecords: [{ challengeId: 'rainmaker', completed: true, bestAttemptCount: 3 }] },
    ]) expect(parseProgress(JSON.stringify({ ...fresh(), ...patch }))).toBeNull()
  })

  it('enforces byte limits including multibyte input', () => {
    expect(parseProgress(' '.repeat(MAX_SAVE_BYTES + 1))).toBeNull()
    expect(parseProgress(JSON.stringify({ version: 1, discoveredIds: [], ignored: '\u00e9'.repeat(MAX_SAVE_BYTES / 2) }))).toBeNull()
    expect(saveProgress({ ...fresh(), failedPairKeys: ['x'.repeat(MAX_SAVE_BYTES)] })).toBe(false)
  })

  it('normalizes references, canonicalizes failures and retains historical no-reactions', () => {
    const progress = parseProgress(JSON.stringify({
      ...fresh(), discoveredIds: ['ember', 'ember', 'steam', 'missing'],
      discoveredRecipeIds: ['first-vapor', 'first-vapor', 'missing', 'rainfall'],
      revealedHintRecipeIds: ['concentrated-flame', 'missing', 'rainfall'],
      favoriteIds: ['ember', 'ember', 'rain', 'missing'],
      failedPairKeys: ['tide::gale', 'gale::tide', 'ember::tide', 'missing::ember', 'ember', 'ember::tide::gale'],
      unlockedEraIds: ['missing', 'first-light', 'first-light'], activeEraId: 'missing',
      rewardedChallengeEraIds: ['first-light', 'first-light', 'missing'], rewardedCollectionIds: ['missing'],
      experimentHistory: [
        { id: 1, inputs: ['ember', 'tide'], outcome: 'no-reaction' },
        { id: 2, inputs: ['missing', 'tide'], outcome: 'no-reaction' },
        { id: 3, inputs: ['ember', 'tide'], outcome: 'locked', lockedEraId: 'stone-age', resultId: 'steam' },
        { id: 4, inputs: ['ember', 'tide'], outcome: 'known', recipeId: 'first-vapor', resultId: 'rain' },
      ],
      challengeRecords: [{ challengeId: 'unknown', completed: true, bestAttemptCount: 4 }],
    }))!
    expect(progress.discoveredIds).toEqual([...starterElementIds, 'steam'])
    expect(progress.discoveredRecipeIds).toEqual(['first-vapor'])
    expect(progress.revealedHintRecipeIds).toEqual(['concentrated-flame'])
    expect(progress.favoriteIds).toEqual(['ember'])
    expect(progress.failedPairKeys).toEqual(['gale::tide'])
    expect(progress.activeEraId).toBe('first-light')
    expect(progress.rewardedChallengeEraIds).toEqual(['first-light'])
    expect(progress.rewardedCollectionIds).toEqual([])
    expect(progress.challengeRecords).toEqual([])
    expect(progress.experimentHistory).toEqual([{ id: 1, inputs: ['ember', 'tide'], outcome: 'no-reaction' }])
  })

  it('caps oldest-first history at the newest 50 and deduplicates sequence IDs', () => {
    const history = Array.from({ length: 60 }, (_, index) => ({ id: index + 1, inputs: ['gale', 'tide'], outcome: 'no-reaction' }))
    const parsed = parseProgress(JSON.stringify({ ...fresh(), experimentHistory: [...history.reverse(), history[0]] }))!
    expect(parsed.experimentHistory).toHaveLength(MAX_EXPERIMENT_HISTORY)
    expect(parsed.experimentHistory[0].id).toBe(11)
    expect(parsed.experimentHistory.at(-1)?.id).toBe(60)
  })

  it('reconciles legacy eras and grants without minting Insight rewards', () => {
    const discoveries = elements.map((element) => element.id)
    for (const version of [1, 2, 3, 4, 5, 6]) {
      const parsed = parseProgress(JSON.stringify({
        ...fresh(), version, discoveredIds: discoveries, hintCredits: 1, insightCredits: 1,
      }))!
      expect(parsed.unlockedEraIds).toEqual(eras.map((era) => era.id))
      expect(parsed.insightCredits).toBe(version < 3 ? 3 : 1)
      expect(parsed.experimentHistory).toEqual([])
      expect(parsed.rewardedCollectionIds).toEqual(collections.map((collection) => collection.id))
      expect(parsed.rewardedChallengeEraIds).toEqual(version === 5 ? eras.map((era) => era.id) : [])
    }
  })

  it('uses the same parser for loading and handles unavailable storage', () => {
    const raw = exportProgress(fresh())
    window.localStorage.setItem('unwritten-atlas-progress', raw)
    expect(loadProgress()).toEqual(parseProgress(raw))
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
    expect(loadProgress()).toBeNull()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
    expect(saveProgress(fresh())).toBe(false)
  })

  it('retains v7 reward markers but never retrospectively rewards unmarked imports or reloads', () => {
    const progress = { ...fresh(), discoveredIds: elements.map((element) => element.id), insightCredits: 0 }
    expect(parseProgress(exportProgress(progress))?.rewardedCollectionIds).toEqual([])
    const marked = { ...progress, rewardedCollectionIds: [collections[0].id, collections[0].id, 'missing'] }
    expect(saveProgress(marked)).toBe(true)
    expect(loadProgress()?.rewardedCollectionIds).toEqual([collections[0].id])
    expect(loadProgress()?.insightCredits).toBe(0)
  })

  it('unlocks the Iron gate and grants ore without a loading reward', () => {
    const parsed = parseProgress(exportProgress({
      ...fresh(), discoveredIds: ['bronze', 'forge', 'law', 'city'], insightCredits: 0,
    }))!
    expect(parsed.unlockedEraIds).toContain('iron-age')
    expect(parsed.discoveredIds).toContain('iron-ore')
    expect(parsed.insightCredits).toBe(0)
    expect(parsed.rewardedCollectionIds).toEqual([])
  })
})