const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const branches = await prisma.branch.findMany({
      include: { halls: true, bookings: true }
    });
    res.json(branches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const branch = await prisma.branch.findUnique({
      where: { id: req.params.id },
      include: { halls: true, bookings: true, manager: true }
    });
    if (!branch) {
      return res.status(404).json({ error: 'Branch not found' });
    }
    res.json(branch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { managerEmail, managerPassword, ...branchData } = req.body;
    
    // Create the branch
    const branch = await prisma.branch.create({
      data: branchData
    });
    
    // Create manager user if credentials provided
    if (managerEmail && managerPassword) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash(managerPassword, 12);
      
      await prisma.user.create({
        data: {
          email: managerEmail,
          password: hashedPassword,
          name: `Manager - ${branchData.name}`,
          role: 'BRANCH_MANAGER',
          branchId: branch.id
        }
      });
    }
    
    res.json(branch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { managerEmail, managerPassword, ...branchData } = req.body;
    
    // Update the branch
    const branch = await prisma.branch.update({
      where: { id: req.params.id },
      data: branchData
    });
    
    // Update or create manager user if credentials provided
    if (managerEmail && managerPassword) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash(managerPassword, 12);
      
      // Check if manager already exists for this branch
      const existingManager = await prisma.user.findFirst({
        where: { branchId: req.params.id }
      });
      
      if (existingManager) {
        // Update existing manager
        await prisma.user.update({
          where: { id: existingManager.id },
          data: {
            email: managerEmail,
            password: hashedPassword,
            name: `Manager - ${branchData.name || existingManager.name}`
          }
        });
      } else {
        // Create new manager
        await prisma.user.create({
          data: {
            email: managerEmail,
            password: hashedPassword,
            name: `Manager - ${branchData.name}`,
            role: 'BRANCH_MANAGER',
            branchId: req.params.id
          }
        });
      }
    }
    
    res.json(branch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.branch.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Branch deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
