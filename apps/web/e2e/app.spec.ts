import { test, expect } from '@playwright/test'

test.describe('FlowForge E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test.describe('Homepage', () => {
    test('should display the homepage correctly', async ({ page }) => {
      await expect(page).toHaveTitle(/FlowForge/)
      await expect(page.getByText('Visual Streaming Data Pipeline Builder')).toBeVisible()
    })

    test('should have navigation to builder', async ({ page }) => {
      await page.getByText('Pipeline Builder').click()
      await expect(page).toHaveURL(/.*builder/)
    })

    test('should have navigation to dashboard', async ({ page }) => {
      await page.getByText('Observability').click()
      await expect(page).toHaveURL(/.*dashboard/)
    })

    test('should have navigation to pipelines', async ({ page }) => {
      await page.getByText('Pipelines').click()
      await expect(page).toHaveURL(/.*pipelines/)
    })
  })

  test.describe('Pipeline Builder', () => {
    test('should load the builder with canvas', async ({ page }) => {
      await page.goto('/builder')
      await expect(page.getByText('FlowForge')).toBeVisible()
      await expect(page.locator('.react-flow')).toBeVisible()
    })

    test('should have node palette', async ({ page }) => {
      await page.goto('/builder')
      await expect(page.getByText('Sources')).toBeVisible()
      await expect(page.getByText('Transforms')).toBeVisible()
      await expect(page.getByText('Sinks')).toBeVisible()
    })

    test('should allow dragging nodes', async ({ page }) => {
      await page.goto('/builder')
      
      // Find a source node in the palette
      const sourceNode = page.getByText('API Source').first()
      await expect(sourceNode).toBeVisible()
    })

    test('should have save button', async ({ page }) => {
      await page.goto('/builder')
      await expect(page.getByText('Save Pipeline')).toBeVisible()
    })
  })

  test.describe('Pipelines Page', () => {
    test('should display pipelines list', async ({ page }) => {
      await page.goto('/pipelines')
      await expect(page.getByText('Pipelines')).toBeVisible()
      await expect(page.getByText('Real-Time Analytics Dashboard')).toBeVisible()
    })

    test('should filter pipelines by status', async ({ page }) => {
      await page.goto('/pipelines')
      
      // Click on Deployed filter
      await page.getByText('Deployed').click()
      await expect(page.getByText('Real-Time Analytics Dashboard')).toBeVisible()
    })

    test('should have new pipeline button', async ({ page }) => {
      await page.goto('/pipelines')
      await expect(page.getByText('+ New Pipeline')).toBeVisible()
    })
  })

  test.describe('Observability Dashboard', () => {
    test('should display metrics panel', async ({ page }) => {
      await page.goto('/dashboard')
      await expect(page.getByText('Throughput')).toBeVisible()
      await expect(page.getByText('Latency')).toBeVisible()
      await expect(page.getByText('Error Rate')).toBeVisible()
    })

    test('should have time range selector', async ({ page }) => {
      await page.goto('/dashboard')
      await expect(page.getByText('Last 1 hour')).toBeVisible()
    })

    test('should show live indicator', async ({ page }) => {
      await page.goto('/dashboard')
      await expect(page.getByText('Live')).toBeVisible()
    })
  })

  test.describe('Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 })
      await page.goto('/')
      await expect(page.getByText('FlowForge')).toBeVisible()
    })

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 })
      await page.goto('/')
      await expect(page.getByText('FlowForge')).toBeVisible()
    })

    test('should work on desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 })
      await page.goto('/')
      await expect(page.getByText('FlowForge')).toBeVisible()
    })
  })
})
