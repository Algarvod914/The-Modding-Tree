addLayer("w", {
    name: "wings", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "W", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#b8b8b8",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "wings", // Name of prestige currency
    baseResource: "flies", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade('w', 14)) mult = mult.times(upgradeEffect('w', 14))
        if (hasUpgrade('w', 21)) mult = mult.times(2);
        if (hasMilestone('f',2) && !inChallenge('h', 12)) mult = mult.times(3)
        if (hasUpgrade('m',11)) mult = mult.times(5)
        if (hasUpgrade('m', 14)&& !inChallenge('h', 31)) mult = mult.times(upgradeEffect('m', 14));
        if (hasUpgrade('m', 24)&& !inChallenge('h', 31)) mult = mult.times(upgradeEffect('m', 24));
        mult = mult.times(Decimal.pow(6, player.v.points));
        if (hasUpgrade('e', 11)) mult = mult.times(100);
        if (hasUpgrade('f', 23)) mult = mult.times(upgradeEffect('f', 23));
        if (hasUpgrade('e', 31)) mult = mult.times(upgradeEffect('e', 31));
        if (hasUpgrade('u', 23)) mult = mult.times(upgradeEffect('u', 23));
        if (hasUpgrade('vi', 26)) mult = mult.times(upgradeEffect('vi', 26));
        if (hasUpgrade('s', 12)) mult = mult.times(upgradeEffect('s', 12));
        if (hasUpgrade('f', 31)) mult = mult.times("1e300");
        if (hasChallenge('h', 11)) {
            mult = mult.pow(challengeEffect('h', 11))
        }
        if (hasUpgrade('m', 42)) mult = mult.times(upgradeEffect('m', 42));
        if (hasChallenge('h', 22)) {
            mult = mult.pow(challengeEffect('h', 22))
        };
        if (inChallenge('h', 31)) {
            mult = mult.pow(0.5)
        };
        if (inChallenge('h', 42)) {
            mult = mult.pow(0.1)
        };
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    passiveGeneration(){if (hasMilestone('f',4) && !hasMilestone('m',1) && !hasUpgrade('e',11) && !hasMilestone('s',1)){
        return 0.01
    } else if(hasMilestone('m',1) || hasUpgrade('e',11) || hasMilestone('s',1)){
        return 1
    }
    return 0},
    row: 0, // Row the layer is in on the tree (0 is the first row)

    autoUpgrade(){
        return hasMilestone('m', 2) || hasMilestone('s',1)
    },

    doReset(resettingLayer) {
        let keep = [];

        if(hasMilestone('p',1)) keep.push("upgrades");
        if(hasUpgrade('e',11)) keep.push("upgrades");
        if(hasMilestone('s',1)) keep.push("upgrades");

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("w",keep)
        }
    },
    
    upgrades: {
        11: {
            title: "Bit flies!",
            description: "Double your Flies eaten.",
            cost: new Decimal(1),
        },

        12: {
            title: "Salty flies!",
            description: "1.5x flies eaten",
            cost: new Decimal(3),
            unlocked() { return hasUpgrade("w", 11) },
        },

        13: {
            title: "Sweet flies!",
            description: "Wings eaten boost flies eaten",
            cost: new Decimal(5),
            effect() {
                let eff = player[this.layer].points.add(1).pow(0.5);
                eff = softcap(eff,new Decimal(1000),0.4)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("w", 12) },
        },

        14: {
            title: "Spicy flies!",
            description: "flies eaten boost wings eaten",
            cost: new Decimal(10),
            effect() {
                let eff = player.points.add(1).pow(0.15);
                eff = softcap(eff,new Decimal(1000),0.4);
                return eff
            },

            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("w", 13) },
        },

        21: {
            title: "Fried flies!",
            description: "Double your wings eaten.",
            cost: new Decimal(15),
            unlocked() { return hasUpgrade("w", 14) },
        },

        22: {
            title: "Boiled flies!",
            description: "Triple your flies eaten.",
            cost: new Decimal(50),
            unlocked() { return hasUpgrade("w", 21) },
        },

        23: {
            title: "Stewed flies!",
            description: "Wings eaten boost flies eaten, again",
            cost: new Decimal(150),
            effect() {
                let eff = player[this.layer].points.add(1).pow(0.3);
                eff = softcap(eff,new Decimal(1000),0.4);
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("w", 22) },
        },

        24: {
            title: "Roasted flies!",
            description: "Flies eaten boost flies eaten, again",
            cost: new Decimal(1000),
            effect() {
                return player.points.add(1).pow(0.2)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("w", 23) },
        },
        31: {
            title: "File Wings.docx Number I",
            description: "You were bored, and you wanted a pet so you went to plant shop and saw a carnivorous plant, And you loved it from the first sight. You began to feed it with flies, 1e250x Flies",
            cost: new Decimal("1e33600"),
            style: {
                "width": "300px",
            },
            unlocked() { return hasUpgrade("s", 36) },
        },

        },
    hotkeys: [
        {key: "w", description: "W: Tear flies for wings", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true}
})

addLayer("f", {
    name: "farms", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "F", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    color: "#52432eff",
    branches: ["w"],
    requires: new Decimal("1e5"), // Can be a function that takes requirement increases into account
    resource: "farms", // Name of prestige currency
    baseResource: "flies", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 2, // Prestige currency exponent
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade("f", 13) && !inChallenge('h', 12)) {
            mult = mult.div(upgradeEffect("f", 13))
        }
        if (hasUpgrade("m", 23)) {
            mult = mult.div(upgradeEffect("m", 23))
        }
        if (hasUpgrade("m", 43)) {
            mult = mult.div(upgradeEffect("m", 43))
        }
        if (hasUpgrade("f", 15)) {
            mult = mult.div(upgradeEffect("f", 15))
        }
        if (hasUpgrade("m", 54)) {
            mult = mult.div(upgradeEffect("m", 54))
        }
        if (hasUpgrade("m", 61)) {
            mult = mult.div(upgradeEffect("m", 61))
        }
        if (hasUpgrade('e', 11)) mult = mult.div(100);
        mult = mult.div(Decimal.pow(6, player.v.points));
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    canBuyMax() {
        return hasMilestone('m', 3)
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    autoPrestige(){return hasChallenge('h', 12) || hasUpgrade('e',11) || hasMilestone('s',1)},
    resetsNothing(){return hasChallenge('h', 12) || hasUpgrade('e',11) || hasMilestone('s',1)},
    autoUpgrade(){
        return hasMilestone('s',1)
    },

    milestones : {
        1: {
            requirementDescription:"1 Fly Farm",
            effectDescription: "x4 Flies eaten",
            done() {return player.f.points.gte(1)}
        },
        2: {
            requirementDescription:"2 Fly Farm",
            effectDescription: "x3 Wings",
            done() {return player.f.points.gte(2)},
            unlocked() { return hasMilestone("f",1) },
        },
        3: {
            requirementDescription:"4 Fly Farm",
            effectDescription: "Unlock PEGI. A good source of food for flies",
            done() {return player.f.points.gte(4)},
            unlocked() { return hasMilestone("f",2) },
        },
        4: {
            requirementDescription:"5 Fly Farm",
            effectDescription: "Generate 1% of wings you would gain on tearing flies",
            done() {return player.f.points.gte(5)},
            unlocked() { return hasMilestone("f",3) },
        },
        5: {
            requirementDescription:"10 Fly Farm",
            effectDescription: "Unlock Metabolism reset",
            done() {return player.f.points.gte(10)},
            unlocked() { return hasUpgrade("f",13) },
        },
    },
    doReset(resettingLayer) {
        let keep = [];

        if(hasMilestone('m',5)) keep.push("upgrades");
        if(hasMilestone('m',5)) keep.push("milestones");
        if(hasUpgrade('e',11)) keep.push("upgrades");
        if(hasUpgrade('e',11)) keep.push("milestones");
        if(hasMilestone('s',1)) keep.push("upgrades");

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("f",keep)
        }
    },

    upgrades: {
        11:{
            title: "Flies superfood",
            description: "Fly Farms boost flies eaten",
            effect() {
                return player.f.points.add(1).pow(3)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(6),
            unlocked() { return hasMilestone("f",4) },
        },
        12:{
            title: "PEGI 18",
            description: "Farms boost PEGI 18 Boosts",
            effect() {
                return player.f.points.add(1).pow(0.5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(7),
            unlocked() { return hasUpgrade("f",11) },
        },
        13:{
            title: "Flies make it cheap",
            description: "Flies reduce fly farms requirement",
            effect() {
                return player.points.add(1).pow(0.1)
            },
            effectDisplay() { return "/" + format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(8),
            unlocked() { return hasUpgrade("f",12) },
        },
        14:{
            title: "You missed them",
            description: "Farms Boost Flies",
            effect() {
                return player.f.points.add(1).pow(10)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(39),
            unlocked() { return hasUpgrade("m",51) },
        },
        15:{
            title: "Farming in habitats",
            description: "Habitats reduce requirement of farms",
            effect() {
                return player.h.points.add(1).pow(35)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(42),
            unlocked() { return hasUpgrade("f",14) },
        },
        21:{
            title: "Breeding Flies",
            description: "Flies boost itself",
            effect() {
                return player.points.add(1).pow(0.03)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(44),
            unlocked() { return hasUpgrade("f",15) },
        },
        22:{
            title: "Fly selection",
            description: "Flies boost PEGI 18 Boosts",
            effect() {
                return player.points.add(1).pow(0.02)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(47),
            unlocked() { return hasUpgrade("f",21) },
        },
        23:{
            title: "Hybrid flies",
            description: "Flies boost wings further",
            effect() {
                return player.points.add(1).pow(0.03)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(66),
            unlocked() { return hasUpgrade("f",22) },
        },
        24:{
            title: "Overcrowded flies",
            description: "Flies boost itself further",
            effect() {
                return player.points.add(1).pow(0.027)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(71),
            unlocked() { return hasUpgrade("f",23) },
        },
        25:{
            title: "Fat flies",
            description: "Habitats Boost PEGI 18 Boosts",
            effect() {
                return player.h.points.add(1).pow(30)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(74),
            unlocked() { return hasUpgrade("f",24) },
        },
        31: {
            title: "File Farms.pdf Number II",
            description: "Your creature began to grow, and you realized catching flies isn't enough so you began to buid fly farms your friend Claire notices it, x1e300 Wings",
            cost: new Decimal(398),
            style: {
                "width": "300px",
            },
            unlocked() { return hasUpgrade("s", 36) },
        },
    },
    hotkeys: [
        {key: "f", description: "f: Make a fly farm", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return player.w.unlocked},
})

addLayer("p", {
    name: "PEGI", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "P", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#FF0000",
    requires: new Decimal("1e4"), // Can be a function that takes requirement increases into account
    resource: "PEGI Points", // Name of prestige currency
    baseResource: "wings", // Name of resource prestige is based on
    baseAmount() {return player.w.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.3, // Prestige currency exponent
    branches: ["w"],
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1);
        if (hasUpgrade('f', 12) && !inChallenge('h', 12)) mult = mult.times(upgradeEffect("f",12));
        if (hasUpgrade('m', 13)&& !inChallenge('h', 31)) mult = mult.times(upgradeEffect("m",13));
        if (hasUpgrade('m', 11)) mult = mult.times(2);
        if (hasUpgrade('m', 22)) mult = mult.times(5);
        if (hasUpgrade('m', 24)) mult = mult.times(upgradeEffect("m",24));
        if (hasChallenge('h', 21)) mult = mult.pow(1.02);
        if (hasUpgrade('f', 22)) mult = mult.times(upgradeEffect("f",22));
        mult = mult.times(Decimal.pow(6, player.v.points));
        if (hasUpgrade('m', 52)) mult = mult.times(upgradeEffect("m",52));
        if (hasUpgrade('m', 53)) mult = mult.times(upgradeEffect("m",53));
        if(hasMilestone('v',3)) mult = mult.times(milestoneEffect("v",3));
        if (hasUpgrade('m', 62)) mult = mult.times(upgradeEffect("m",62));
        if (hasUpgrade('f', 25)) mult = mult.times(upgradeEffect("f",25));
        if (hasUpgrade('m', 71)) mult = mult.times(upgradeEffect("m",71));
        if (hasUpgrade('e', 11)) mult = mult.times(100);
        if (hasUpgrade('e', 71)) mult = mult.times(upgradeEffect("e",71));
        if (hasUpgrade('u', 13)) mult = mult.times(upgradeEffect("u",13));
        if (hasUpgrade('e', 91)) mult = mult.times(upgradeEffect("e",91));
        if (hasUpgrade('e', 92)) mult = mult.times(upgradeEffect("e",92));
        if (hasUpgrade('e', 93)) mult = mult.times(upgradeEffect("e",93));
        if (hasUpgrade('e', 94)) mult = mult.times(upgradeEffect("e",94));
        if (hasUpgrade('vi', 13)) mult = mult.times(upgradeEffect("vi",13));
        if (hasUpgrade('vi', 22)) mult = mult.times(upgradeEffect("vi",22));
        if (hasUpgrade('e', 111)) mult = mult.times(upgradeEffect("e",111));
        if (hasUpgrade('s', 11)) mult = mult.pow(1.02);
        if (hasUpgrade('s', 14)) mult = mult.times(upgradeEffect("s",14));
        if (hasUpgrade('p', 11)) mult = mult.times("1e123");
        if (inChallenge('h', 31)) {
            mult = mult.pow(0.5)
        };
        if (inChallenge('h', 42)) {
            mult = mult.pow(0.1)
        };
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    effect() {
        if(!inChallenge('h', 21) && !inChallenge('h',41)){
            let eff = player.p.points.add(1).pow(0.9);
            
            eff = softcap(eff,new Decimal("1e278"),0.4);
            return eff
        }
		
	},
	effectDescription() {
        if(!inChallenge('h', 21) && !inChallenge('h',41)){
            if(player.p.points.gte("1.79e308")){
                return "which are boosting flies eaten by "+format(tmp.p.effect) + "x (softcapped)"
            };
            return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
        } else {
            if(inChallenge('h', 21)) {
                return "PEGI 18 is useless in desert"
            } else if(inChallenge('h', 41)) {
                return "PEGI 18 is frozen in pole"
            }
            
        }
		
	},
    passiveGeneration(){return hasChallenge("h",21) || hasUpgrade('e',11) || hasMilestone('s',1)},
    row: 1, // Row the layer is in on the tree (0 is the first row)

    milestones: {
        1: {
            requirementDescription:"200 PEGI Resets",
            effectDescription: "PEGI 18 Boost: Keep Fly upgrades on Farm and PEGI Reset",
            done() {return player.p.points.gte(200)},
        },
    },

    buyables: {
    11: {
        title: "Feed Flies",
        cost(x = getBuyableAmount(this.layer, this.id)) {
            return new Decimal(100).mul(Decimal.pow(1.8, x))
        },
        purchaseLimit: 100,
        effect(x = getBuyableAmount(this.layer, this.id)) {
            return Decimal.pow(2, x)
        },
        display() {
            return `Cost: ${format(this.cost())}\nBought: ${getBuyableAmount(this.layer, this.id)}/100\nEffect: ${format(this.effect())}x`
        },
        canAfford() {
            return player.p.points.gte(this.cost()) && getBuyableAmount(this.layer, this.id).lt(this.purchaseLimit)
        },
        buy() {
            player.p.points = player.p.points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        buyMax() {
            if (!this.canAfford()) return

            let current = getBuyableAmount(this.layer, this.id)
            let base = new Decimal(100)
            let growth = new Decimal(1.8)


            let maxAffordable = player.p.points.div(base).log(growth).add(1).floor()
            let targetLevel = Decimal.min(maxAffordable, this.purchaseLimit)

            if (targetLevel.gt(current)) {
                setBuyableAmount(this.layer, this.id, targetLevel)
            }
        }
    }
    },

    upgrades: {
        11: {
            title: "File PEGI 18 Number III",
            description: "Claire: Ewww your house smells like PEGI 18 what in the hell are you doing with these flies, you shown her your new pet, You: Look this is my plant and It's very hungry x1e123 PEGI 18 Points",
            cost: new Decimal("1e28900"),
            style: {
                "width": "300px",
            },
            unlocked() { return hasUpgrade("s", 36) },
        },
    },
    update(diff) {
        if (hasMilestone('m', 4)) {
            if (layers.p.buyables[11].canAfford()) {
                layers.p.buyables[11].buyMax()
            }
        }
    },
    doReset(resettingLayer) {
        let keep = [];
        if(hasUpgrade('e',11)) keep.push("milestones");
        if(hasUpgrade('s',11)) keep.push("upgrades");
        if(hasMilestone('s',1)) keep.push("milestones");

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("p",keep)
        }
    },
    hotkeys: [
        {key: "p", description: "P: Make compost to feed some flies", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasMilestone("f",3)}
})

addLayer("m", {
    name: "metabolism", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "M", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
        total: new Decimal(0)
    }},
    color: "#0eac00",
    requires: new Decimal("1e5"), // Can be a function that takes requirement increases into account
    resource: "enzymes", // Name of prestige currency
    baseResource: "PEGI", // Name of resource prestige is based on
    baseAmount() {return player.p.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.3, // Prestige currency exponent
    branches: ["f"],
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1);
        if(hasUpgrade("m", 21)) mult = mult.times(2);
        if(hasUpgrade('m', 31)) mult = mult.times(upgradeEffect("m",31));
        if(hasUpgrade('m', 33)) mult = mult.times(upgradeEffect("m",33));
        if(hasUpgrade('m', 34)) mult = mult.times(upgradeEffect("m",34));
        if (hasChallenge('h', 22)) {
            mult = mult.times(10)
        };
        if(hasUpgrade('m', 44)) mult = mult.times(upgradeEffect("m",44));
        if(hasMilestone('v',2)) mult = mult.times(milestoneEffect("v",2));
        mult = mult.times(Decimal.pow(6, player.v.points));
        if(hasUpgrade('m', 64)) mult = mult.times(upgradeEffect("m",64));
        if(hasChallenge('h', 32)) mult = mult.pow(1.01);
        if(hasUpgrade("m", 72)) mult = mult.times(1e7);
        if (hasUpgrade('e', 11)) mult = mult.times(100);
        if (hasUpgrade('e', 22)) mult = mult.times(upgradeEffect("e",22));
        if (hasUpgrade('e', 42)) mult = mult.times(1e10);
        if (hasUpgrade('e', 63)) mult = mult.times(upgradeEffect("e",63));
        if (hasUpgrade('e', 72)) mult = mult.times(upgradeEffect("e",72));
        if (hasUpgrade('e', 14)) mult = mult.times(upgradeEffect("e",14));
        if (hasUpgrade('u', 17)) mult = mult.times(upgradeEffect("u",17));
        if (hasUpgrade('e', 84)) mult = mult.times(upgradeEffect("e",84));
        if (hasUpgrade('e', 95)) mult = mult.times(upgradeEffect("e",95));
        if (hasUpgrade('e', 104)) mult = mult.times(upgradeEffect("e",104));
        if (hasUpgrade('s', 11)) mult = mult.pow(1.01);
        if (hasUpgrade('s', 23)) mult = mult.times(upgradeEffect('s',23));
        if(hasUpgrade("m", 81)) mult = mult.times(1e100);
        if(hasUpgrade("v", 11)) mult = mult.times(1e50);
        if (hasUpgrade('vi', 51)) mult = mult.times(upgradeEffect('vi',51));
        return mult
    },
    
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    // effect() {
	// 	return player.p.points.add(1).pow(0.9)
	// },
	// effectDescription() {
	// 	return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
	// },
    // passiveGeneration(){return hasMilestone("f",1)},
    row: 2, // Row the layer is in on the tree (0 is the first row)
    passiveGeneration(){if (hasChallenge('h',31) && !hasUpgrade('e',51) && !hasMilestone('s',1)){
        return 0.0001
    } else if(hasUpgrade('e',51) || hasMilestone('s',1)){
        return 1
    }
    return 0},
    autoUpgrade(){
        return hasMilestone('s',1)
    },

    addPoints(gain) {
        player.m.points = player.m.points.add(gain)
        player.m.total = player.m.total.add(gain)
    },

    doReset(resettingLayer) {
        let keep = [];

        if (hasUpgrade("e", 73)) keep.push("upgrades");
        if (hasUpgrade("e", 73)) keep.push("milestones");
        if(hasUpgrade('s',11)) keep.push("upgrades");
        if(hasMilestone('s',1)) keep.push("milestones");
            

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("m",keep)
        }
    },

    milestones: {
        1: {
            requirementDescription:"1 Total Enzyme",
            effectDescription: "Gain 100% of wings on reset, You've been waiting for this",
            done() {return player.m.total.gte(1)},
        },
        2: {
            requirementDescription:"3 Total Enzyme",
            effectDescription: "Autobuy Wings upgrades",
            done() {return player.m.total.gte(3)},
            unlocked() { return hasMilestone("m",1) },
        },
        3: {
            requirementDescription:"5 Total Enzyme",
            effectDescription: "Buy Max Fly Farms",
            done() {return player.m.total.gte(5)},
            unlocked() { return hasMilestone("m",2) },
        },
        4: {
            requirementDescription:"25 Total Enzyme",
            effectDescription: "Autobuy PEGI 18 Boosts buyable, Don't buy it when it's automated",
            done() {return player.m.total.gte(25)},
            unlocked() { return hasMilestone("m",3) },
        },
        5: {
            requirementDescription:"400 Total Enzyme",
            effectDescription: "Keep Farms Milestones and upgrades on reset",
            done() {return player.m.total.gte(400)},
            unlocked() { return hasMilestone("m",4) },
        },
        6: {
            requirementDescription:"5e6 Total Enzyme",
            effectDescription: "You are ready to move on, Unlock habitats",
            done() {return player.m.total.gte(5e6)},
            unlocked() { return hasMilestone("m",5) },
        },
    },

    upgrades:{
        11: {
            title: "Protease",
            description: "10x Flies, 5x wings, 2x PEGI 18 Boost",
            cost: new Decimal(1),
        },
        12: {
            title: "Amilase",
            description: "Total enzymes boost flies eaten",
            effect() {
                let eff = player.m.total.add(1)
                eff = softcap(eff,new Decimal(1e100),0.4)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(2),
            unlocked() { return hasUpgrade("m", 11) },
        },
        13: {
            title: "Chitinase",
            description: "Total enzymes boost PEGI 18 Boost",
            effect() {
                return player.m.total.add(1).pow(0.4)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(4),
            unlocked() { return hasUpgrade("m", 12) },
        },
        14: {
            title: "Lipase",
            description: "Total Enzymes boost wings",
            effect() {
                return player.m.total.add(1).pow(0.6)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(8),
            unlocked() { return hasUpgrade("m", 13) },
        },
        21: {
            title: "Pepsin",
            description: "2x Enzymes",
            cost: new Decimal(20),
            unlocked() { return hasUpgrade("m", 14) },
        },
        22: {
            title: "Lactase",
            description: "5x PEGI 18 Boost",
            cost: new Decimal(50),
            unlocked() { return hasUpgrade("m", 21) },
        },
        23: {
            title: "Trypsin",
            description: "Reduce Farm requirements based on enzymes",
            cost: new Decimal(200),
            effect() {
                return player.m.points.add(1).pow(0.4)
            },
            effectDisplay() { return "/" + format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 22) },
        },
        24: {
            title: "Sucrase",
            description: "PEGI 18 Points boosts wings",
            cost: new Decimal(1000),
            effect() {
                return player.p.points.add(1).pow(0.1)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 23) },
        },
        31: {
            title: "Papain",
            description: "Farms Boost enzymes",
            cost: new Decimal("1e4"),
            effect() {
                return player.f.points.add(1).pow(0.5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 24) },
        },
        32: {
            title: "Bromelaine",
            description: "Habitats Boost Flies Greatly",
            cost: new Decimal("1e9"),
            effect() {
                return player.h.points.add(1).pow(20)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasChallenge("h", 12) },
        },
        33: {
            title: "I ran out of Enzymes names",
            description: "Enzymes boost itself",
            cost: new Decimal("1e10"),
            effect() {
                return player.m.points.add(1).pow(0.1)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 32) },
        },
        34: {
            title: "Prolactine",
            description: "Flies boost enzyme on a reduced rate",
            cost: new Decimal("3e12"),
            effect() {
                return player.points.add(1).pow(0.01)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 33) },
        },
        41: {
            title: "Testosterone",
            description: "Wings Boost itself on a reduced rate",
            cost: new Decimal("2e15"),
            effect() {
                return player.w.points.add(1).pow(0.05)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 34) },
        },
        42: {
            title: "Cortisol",
            description: "Habitats Boost Wings",
            cost: new Decimal("5e18"),
            effect() {
                return player.h.points.add(1).pow(15)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 41) },
        },
        43: {
            title: "Adrenaline",
            description: "Flies reduce Farm requirement again",
            cost: new Decimal("1e22"),
            effect() {
                return player.points.add(1).pow(0.03)
            },
            effectDisplay() { return "/" + format(upgradeEffect(this.layer, this.id))+"x" }, 
            unlocked() { return hasUpgrade("m", 42) },
        },
        44: {
            title: "Noradrenaline",
            description: "Flies Boost enzymes gain",
            cost: new Decimal("1e30"),
            effect() {
                return player.points.add(1).log10()
            },
            effectDisplay() { return player.points.add(1).log10()+"x" }, 
            unlocked() { return hasUpgrade("m", 43) },
        },
        51: {
            title: "Estrogen",
            description: "Unlock a new set of Farm Upgrades",
            cost: new Decimal("1e40"),
            unlocked() { return hasUpgrade("m", 44) },
        },
        52: {
            title: "Glycogen",
            description: "Farms boost PEGI 18 further",
            cost: new Decimal("1e93"),
            effect() {
                return player.f.points.add(1).pow(5)
            },
            effectDisplay() { return format(player.f.points.add(1).pow(5))+"x" }, 
            unlocked() { return hasMilestone("v", 1) },
        },
        53: {
            title: "Titin",
            description: "Habitats boost PEGI 18 Boosts",
            cost: new Decimal("1e119"),
            effect() {
                return player.f.points.add(1).pow(7)
            },
            effectDisplay() { return format(player.f.points.add(1).pow(7))+"x" }, 
            unlocked() { return hasUpgrade("m", 52) },
        },
        54: {
            title: "HCl",
            description: "Farm reduce their own requirement",
            cost: new Decimal("4e137"),
            effect() {
                return player.f.points.add(1).pow(29)
            },
            effectDisplay() { return format(this.effect())+"x" }, 
            unlocked() { return hasUpgrade("m", 53) },
        },
        61: {
            title: "Catalase",
            description: "PEGI 18 reduces farms requirements",
            cost: new Decimal("1e158"),
            effect() {
                return player.p.points.add(1).pow(0.1)
            },
            effectDisplay() { return format(this.effect())+"x" }, 
            unlocked() { return hasUpgrade("m", 54) },
        },
        62: {
            title: "Antiprotease",
            description: "Farms boost PEGI 18 Boosts",
            cost: new Decimal("5e158"),
            effect() {
                return player.f.points.add(1).pow(20)
            },
            effectDisplay() { return format(this.effect())+"x" }, 
            unlocked() { return hasUpgrade("m", 61) },
        },
        63: {
            title: "Antilipase",
            description: "Enzymes boost flies",
            cost: new Decimal("1e188"),
            effect() {
                return player.m.points.add(1).pow(0.3)
            },
            effectDisplay() { return format(this.effect())+"x" }, 
            unlocked() { return hasUpgrade("m", 62) },
        },
        64: {
            title: "Antiamilase",
            description: "Enzymes boost itself at a super reduced rate",
            cost: new Decimal("2e195"),
            effect() {
                return player.m.points.add(1).pow(0.05)
            },
            effectDisplay() { return format(this.effect())+"x" }, 
            unlocked() { return hasUpgrade("m", 63) },
        },
        71: {
            title: "Antiachitinase",
            description: "Enzymes boost PEGI 18 Boosts at a reduced rate",
            cost: new Decimal("2e251"),
            effect() {
                return player.m.points.add(1).pow(0.15)
            },
            effectDisplay() { return format(this.effect())+"x" }, 
            unlocked() { return hasUpgrade("m", 64) },
        },
        72: {
            title: "Evolutinaze",
            description: "x1e7 enzymes",
            cost: new Decimal("1e300"),
            unlocked() { return hasUpgrade("m", 71) },
        },
        81: {
            title: "File Enzymes.html Number IV",
            description: "You had discovered enzymes, Enzymes that help your creature to digest even more flies, so you use them, But you begin to think is that too far, No you just care about growing your plant, x1e100 Enzymes",
            cost: new Decimal("1e15980"),
            style: {
                "width": "300px",
            },
            unlocked() { return hasUpgrade("s", 36) },
        },
        
    },


    hotkeys: [
        {key: "m", description: "M: Digest your flies for enzymes", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasMilestone('f', 5) || player.m.total.gte(1)},
})

addLayer("h", {
    name: "habitat", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "H", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    color: "#8d6c00",
    requires: new Decimal("1e70"), // Can be a function that takes requirement increases into account
    resource: "habitats", // Name of prestige currency
    baseResource: "wings", // Name of resource prestige is based on
    baseAmount() {return player.w.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 1.5, // Prestige currency exponent
    base:5e15,
    branches: ["f","p"],
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1);
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    // effect() {
	// 	return player.p.points.add(1).pow(0.9)
	// },
	// effectDescription() {
	// 	return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
	// },
    // passiveGeneration(){return hasMilestone("f",1)},
    row: 2, // Row the layer is in on the tree (0 is the first row)
    canBuyMax() {
        return hasUpgrade('e', 22)
    },



    doReset(resettingLayer) {
        let keep = [];

        if (resettingLayer == "e" && hasUpgrade("e", 52) || hasMilestone("s", 1)) {
            keep.push("challenges");
            keep.push("challengeData");
            keep.push("milestones");
            keep.push("upgrades");
        };
        if (resettingLayer == "u" && hasUpgrade("e", 52) || hasMilestone("s", 1)) {
            keep.push("challenges");
            keep.push("challengeData");
            keep.push("milestones");
            keep.push("upgrades");
        };
        if (resettingLayer == "vi" && hasUpgrade("e", 52) || hasMilestone("s", 1)) {
            keep.push("challenges");
            keep.push("challengeData");
            keep.push("milestones");
            keep.push("upgrades");
        };
        if (resettingLayer == "s" && hasMilestone("s", 1)) {
            keep.push("challenges");
            keep.push("challengeData");
            keep.push("milestones");
            keep.push("upgrades");
        };

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("h",keep)
        }
    },

    autoPrestige(){return hasUpgrade('e',52) || hasMilestone('s',1)},
    resetsNothing(){return hasUpgrade('e',52) || hasMilestone('s',1)},

    milestones: {
        1: {
            requirementDescription:"1 Habitat",
            effectDescription: "Unlock Temperate Forest Challenge",
            done() {return player.h.points.gte(1)},
        },
        2: {
            requirementDescription:"2 Habitats",
            effectDescription: "Unlock Steppe Challenge",
            done() {return player.h.points.gte(2)},
            unlocked() { return player.h.points.gte(1) },
        },
        3: {
            requirementDescription:"3 Habitats",
            effectDescription: "Unlock Desert Challenge",
            done() {return player.h.points.gte(3)},
            unlocked() { return player.h.points.gte(2) },
        },
        4: {
            requirementDescription:"4 Habitats",
            effectDescription: "Unlock Rainforest Challenge",
            done() {return player.h.points.gte(4)},
            unlocked() { return player.h.points.gte(3) },
        },
        5: {
            requirementDescription:"5 Habitats",
            effectDescription: "Unlock Tundra Challenge",
            done() {return player.h.points.gte(5)},
            unlocked() { return player.h.points.gte(4) },
        },
        6: {
            requirementDescription:"6 Habitats",
            effectDescription: "Unlock Death Valley Challenge",
            done() {return player.h.points.gte(6)},
            unlocked() { return player.h.points.gte(5) },
        },
        7: {
            requirementDescription:"7 Habitats",
            effectDescription: "Unlock Pole Challenge, this one will be very hard",
            done() {return player.h.points.gte(7)},
            unlocked() { return player.h.points.gte(6) },
        },
        8: {
            requirementDescription:"17 Habitats",
            effectDescription: "Unlock Volcano Challenge, Last challenge before Evolution",
            done() {return player.h.points.gte(17)},
            unlocked() { return player.h.points.gte(7) },
        },
    },

    challenges: {
        11: {
            name: "Temperate Forest",
            challengeDescription: "The mild climate dampens wing speed. Fly eating is raised to ^0.75.",
            unlocked() { return player.h.points.gte(1) },
            goalDescription: "Reach 1e38 Wings",
            canComplete() { return player.w.points.gte(1e38) },
            rewardDescription: "^1.01 Flies and Wings",
            rewardEffect() { return new Decimal(1.01) },
        },
        12: {
            name: "Steppe",
            challengeDescription: "Strong winds sweep away fly farm productivity. Fly Farms are useless",
            unlocked() { return player.h.points.gte(2) },
            goalDescription: "Reach 1e85 Wings",
            canComplete() { return player.w.points.gte("1e85") },
            rewardDescription: "Unlocks new Metabolism Upgrades and Automate Fly Farms and they reset nothing",
        },
        21: {
            name: "Desert",
            challengeDescription: "Extreme heat depletes resources. PEGI 18 is useless",
            unlocked() { return player.h.points.gte(3) },
            goalDescription: "Reach 1e84 Wings",
            canComplete() { return player.w.points.gte("1e84") },
            rewardDescription: "Generate 100% of PEGI 18 Boosts on reset and ^1.02 PEGI 18 Boosts",
        },
        22: {
            name: "Rainforest",
            challengeDescription: "Dense foliage hampers movement. Flies eaten is square rooted",
            unlocked() { return player.h.points.gte(4) },
            goalDescription: "Reach 1e75 Wings",
            canComplete() { return player.w.points.gte(1e75) },
            rewardDescription: "^1.03 Flies,Wings, 10x Enzymes",
            rewardEffect() { return new Decimal(1.03) },
        },
        31: {
            name: "Tundra",
            challengeDescription: "Freezing temperatures slow biological activity. ^0.5 Flies,PEGI 18 Boosts,Wings Enzyme upgrades 12,13,14,24 Do not work",
            unlocked() { return player.h.points.gte(5) },
            goalDescription: "Reach 1e22 Wings",
            canComplete() { return player.w.points.gte(1e22) },
            rewardDescription: "Passively generates 0.01% of Enzyme per second.",
        },
        32: {
            name: "Death Valley",
            challengeDescription: "Scorching, barren, and unforgiving. Flies ^0.1 and PEGI 18 Boosts buyable is disabled.",
            unlocked() { return player.h.points.gte(6) },
            goalDescription: "Reach 1e17 Flies",
            canComplete() { return player.points.gte(1e17) },
            rewardDescription: "^1.01 Enzymes",
        },
        41: {
            name: "Pole",
            challengeDescription: "Sub-zero blizzard freeze PEGI 18 and wings making them useless. PEGI 18 and Wings are useless also flies are ^0.2",
            unlocked() { return player.h.points.gte(7) },
            goalDescription: "Reach 1e80 Wings",
            canComplete() { return player.w.points.gte(1e80) },
            rewardDescription: "Unlock Varieties of Flies",
        },
        42: {
            name: "Volcano",
            challengeDescription: "Extreme pressure and magma. ^0.05 Flies,  ^0.1 Wings,PEGI 18",
            unlocked() { return player.h.points.gte(17) },
            goalDescription: "Reach 5e33 Wings",
            canComplete() { return player.w.points.gte("5e33") },
            rewardDescription: "Unlock Evolution reset at 1.79e308 Enzymes. ^1.05 Flies",
            rewardEffect() { return new Decimal(1.05) },
        },
    },

    upgrades: {
        11: {
            title: "File HAbitats.html Number V",
            description: "Your plant stopped growing, Why? because It wants to travel, You got your plant through different locations even threw it in volcano, It survived through everything, x1e100 flies",
            cost: new Decimal("189"),
            style: {
                "width": "300px",
            },
            unlocked() { return hasMilestone("s", 6) },
        }
    },


    hotkeys: [
        {key: "h", description: "H: Move to another habitat", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasMilestone('m', 6) || player.h.points.gte(1)},
})

addLayer("v", {
    name: "varieties", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "V", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 2, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    color: "rgb(196, 183, 7)",
    branches: ["p"],
    requires: new Decimal("50"), // Can be a function that takes requirement increases into account
    resource: "varieties", // Name of prestige currency
    baseResource: "farms", // Name of resource prestige is based on
    baseAmount() {return player.f.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 1, // Prestige currency exponent
    base: 1.149,
    gainMult() {
        let mult = new Decimal(1);
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    effect() {
        return Decimal.pow(6, player.v.points)
    },
    effectDescription() {
        return `which are boosting flies,wings,PEGI 18 Boosts,enzymes and divide requirements for farms by ${format(this.effect())}x.`
    },
    // canBuyMax() {
    //     return hasMilestone('m', 3)
    // },
    row: 2, // Row the layer is in on the tree (0 is the first row)
    autoPrestige(){return hasUpgrade('e',53) || hasUpgrade('s',23)},
    resetsNothing(){return hasUpgrade('e',53) || hasUpgrade('s',23)},
    canBuyMax() {return hasUpgrade('e',53) || hasUpgrade('s',23)},
    milestones: {
        1: {
            requirementDescription: "1 Variety: Fruit Fly",
            done() { return player.v.points.gte(1) },
            effectDescription: "Fruit Flies give you new enzyme upgrades",
        },
        2: {
            requirementDescription: "2 Variety: House Fly",
            done() { return player.v.points.gte(2) },
            effect() {return player.points.add(1).log(20)},
            effectDescription() {
                return `Makes flies boost enzymes at super-reduced rate: x${format(this.effect())}x`
            },
            unlocked() { return player.v.points.gte(1) },
        },
        3: {
            requirementDescription: "3 Variety: Botfly",
            done() { return player.v.points.gte(3) },
            effect() {return player.p.points.add(1).pow(0.04)},
            effectDescription() {
                return `PEGI 18 boosts itself at a reduced rate ${format(this.effect())}x`
            },
            unlocked() { return player.v.points.gte(2) },
        },
        4: {
            requirementDescription: "4 Variety: Blow fly",
            done() { return player.v.points.gte(4) },
            effect() {return player.m.points.add(1).pow(0.1)},
            effectDescription() {
                return `Enzymes boosts flies at a reduced rate ${format(this.effect())}x`
            },
            unlocked() { return player.v.points.gte(3) },
        },

    },

    upgrades: {
        11: {
            title: "File Varities Number VI",
            description: "You felt like one species of flies is not enough to grow your creature, x1e50 Enzymes",
            cost: new Decimal("16"),
            style: {
                "width": "300px",
            },
            unlocked() { return hasMilestone("s", 6) },
        }
    },
    doReset(resettingLayer) {
        let keep = [];

        if (hasUpgrade("e", 73)) keep.push("upgrades");
        if (hasUpgrade("e", 73)) keep.push("milestones");
        if(hasUpgrade('s',11)) keep.push("upgrades");
            

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("v",keep)
        }
    },
    hotkeys: [
        {key: "v", description: "v: Diverse flies", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasChallenge("h",41)},
})

addLayer("e", {
    name: "evolution", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "E", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
        total: new Decimal(0)
    }},
    color: "#b300b3",
    requires: new Decimal("1.79e308"), // Can be a function that takes requirement increases into account
    resource: "DNA", // Name of prestige currency
    baseResource: "enzymes", // Name of resource prestige is based on
    baseAmount() {return player.m.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.01, // Prestige currency exponent
    branches: ["m","h","v"],
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1);
        if (hasUpgrade('e', 32)) mult = mult.times(2);
        if (hasUpgrade('e', 61)) mult = mult.times(upgradeEffect('e',61));
        if (hasUpgrade('e', 74)) mult = mult.times(upgradeEffect('e',74));
        if (hasUpgrade('e', 81)) mult = mult.times(upgradeEffect('e',81));
        if (hasUpgrade('u', 15)) mult = mult.times(upgradeEffect('u',15));
        if (hasUpgrade('u', 22)) mult = mult.times(upgradeEffect('u',22));
        if (hasUpgrade('u', 26)) mult = mult.times(upgradeEffect('u',26));
        if (hasUpgrade('vi', 16)) mult = mult.times(upgradeEffect('vi',16));
        if (hasUpgrade('vi', 21)) mult = mult.times(upgradeEffect('vi',21));
        if (hasUpgrade('vi', 27)) mult = mult.times(upgradeEffect('vi',27));
        if (hasUpgrade('s', 11)) mult = mult.times(10);
        if (hasUpgrade('s', 15)) mult = mult.times(upgradeEffect('s',15));
        if (hasUpgrade('s', 26)) mult = mult.times(upgradeEffect('s',26));
        if (hasUpgrade('s', 33)) mult = mult.times(upgradeEffect('s',33));
        if (hasUpgrade('e', 121)) mult = mult.times("1e13");
        if (hasMilestone('s',7)) mult = mult.times("1e10");
        if (hasUpgrade('s', 44)) mult = mult.times(1000);
        if (hasUpgrade('s', 46)) mult = mult.times(upgradeEffect('s',46));
        if (hasUpgrade('vi', 43)) mult = mult.times("1e5");
        if (hasUpgrade('vi', 44)) mult = mult.times(upgradeEffect('vi',44));
        if (hasUpgrade('s', 53)) mult = mult.times("1e7");
        if (hasUpgrade('vi', 46)) mult = mult.times("1e10");
        if (hasUpgrade('s', 55)) mult = mult.times("1e7");
        if (hasUpgrade('vi', 53)) mult = mult.times(upgradeEffect('vi',53));
        if (hasUpgrade('vi', 55)) mult = mult.times("1e9");
        if (hasUpgrade('vi', 56)) mult = mult.times("1e5");
        if (hasUpgrade('vi', 57)) mult = mult.times("1e5");
        if (hasUpgrade('u', 36)) mult = mult.times("1e9");
        if (hasUpgrade('u', 47)) mult = mult.times(upgradeEffect('u',47));
        if (hasUpgrade('u', 51)) mult = mult.times(upgradeEffect('u',51));
        if (hasUpgrade('vi', 63)) mult = mult.times("1e15");
        if (hasUpgrade('ge', 24)) mult = mult.times("1e30");
        if (hasUpgrade('ge', 27)) mult = mult.times("1e25");
        if (hasUpgrade('ge', 44)) mult = mult.times(upgradeEffect('ge',44));
        if (hasUpgrade('ge', 51)) mult = mult.times("1e30");
        return mult
    },
    
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    // effect() {
	// 	return player.p.points.add(1).pow(0.9)
	// },
	// effectDescription() {
	// 	return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
	// },
    // passiveGeneration(){return hasMilestone("f",1)},
    row: 3, // Row the layer is in on the tree (0 is the first row)
    // tabFormat: [
    //     "main-display",
    //     "prestige-button",
    //     "blank",
    //     ["display-text", function() { return `You have <h3>${format(player.e.points)}</h3> DNA` }],
    //     "blank",
    //         "upgrades", 
    //         [
    //             ["", 11, ""],
    //             ["blank", "20px"],
    //             [21, "", 22], 
    //             ["blank", "20px"],
    //             [31, "", 32] 
    //         ]
    // ],

    milestones: {},
    autoUpgrade(){
        return hasMilestone('s',3)
    },
    passiveGeneration(){return hasMilestone('s',5)},

    upgrades:{
        11: {
            title: "The start of Evolution",
            description: "Keep Upgrades and Milestones and generators of Wings,PEGI 18 Boosts,Farms, 100x Flies,Wings,PEGI 18 Boosts,Enzymes, ^1.02 Flies",
            cost: new Decimal(1),
            unlocked() {return true},
            style: {
                "margin-bottom": "30px",
            }
        },
        21: {
            title: "Insectoids",
            description: "Total DNA boosts Flies",
            cost: new Decimal(2),
            unlocked() {return hasUpgrade("e", 11)},
            effect() {
                let eff = player.e.total.add(1).pow(4)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["11"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        22: {
            title: "Mitosis",
            description: "Total DNA boosts Enzymes, + Buy max Habitats",
            effect() {
                let eff = player.e.total.add(1).pow(1.5)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            cost: new Decimal(1),
            unlocked() {return hasUpgrade("e", 11);},
            branches: ["11"],
            style: {
                "margin-bottom": "30px",
                "margin-right": "30px",
            }
        },
        31: {
            title: "Light wings",
            description: "Enzymes Boost Wings",
            cost: new Decimal(2),
            unlocked() {return hasUpgrade("e", 21)},
            effect() {
                let eff = player.m.total.add(1).pow(0.1)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["21"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        32: {
            title: "Meiosis",
            description: "2x DNA",
            cost: new Decimal(2),
            unlocked() {return hasUpgrade("e", 21) && hasUpgrade("e", 22)},
            branches: ["21","22"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        33: {
            title: "Crustaceans",
            description: "Habitats Boost Flies",
            cost: new Decimal(2),
            unlocked() {return hasUpgrade("e", 21) && hasUpgrade("e", 22)},
            effect() {
                let eff = player.h.total.add(1).pow(20)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["22"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        41: {
            title: "Compound Eyes",
            description: "1e20x Flies",
            cost: new Decimal(5),
            unlocked() {return hasUpgrade("e", 31) && hasUpgrade("e", 32) && hasUpgrade("e",33)},
            branches: ["31","32","33"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        42: {
            title: "Liver",
            description: "1e10x Enzymes",
            cost: new Decimal(5),
            unlocked() {return hasUpgrade("e", 31) && hasUpgrade("e", 32) && hasUpgrade("e",33)},
            branches: ["31","32","33"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        51: {
            title: "100% Digestion",
            description: "Generate 100% of Enzymes, Basically 1e4x enzymes",
            cost: new Decimal(15),
            unlocked() {return hasUpgrade("e", 41)},
            branches: ["41"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        52: {
            title: "Generational adaptation",
            description: "Keep Habitat Challenges + Auto Habitats and they reset nothing",
            cost: new Decimal(20),
            unlocked() {return hasUpgrade("e", 41) && hasUpgrade("e",42)},
            branches: ["41","42"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        53: {
            title: "Taxonomical classification",
            description: "Auto Varieties + they reset nothing",
            cost: new Decimal(20),
            unlocked() {return hasUpgrade("e",42)},
            branches: ["42"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        61: {
            title: "Mitochondria",
            description: "Flies boost DNA at Hyper reduced Rate",
            cost: new Decimal(35),
            unlocked() {return hasUpgrade("e", 51)},
            effect() {
                let eff = player.points.log("1e600").add(1)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["51"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        62: {
            title: "Chloroplast",
            description: "Varieties boost Flies Greatly",
            cost: new Decimal(100),
            unlocked() {return hasUpgrade("e", 52)},
            effect() {
                let eff = Decimal.pow(1e4,player.v.points)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["52"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        63: {
            title: "Cuticle",
            description: "Enzymes Boost Itself",
            cost: new Decimal(150),
            unlocked() {return hasUpgrade("e", 52)},
            effect() {
                let eff = player.m.points.add(1).pow(0.06)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["52"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        64: {
            title: "Chromosome",
            description: "DNA boosts Flies again",
            cost: new Decimal(500),
            unlocked() {return hasUpgrade("e", 53)},
            effect() {
                let eff = player.e.total.add(1).pow(5)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["53"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        71: {
            title: "Zigote",
            description: "DNA boosts PEGI 18",
            cost: new Decimal(750),
            unlocked() {return hasUpgrade("e", 61) && hasUpgrade("e", 62) && hasUpgrade("e", 63) && hasUpgrade("e", 64)},
            effect() {
                let eff = player.e.total.add(1).pow(6)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["61","62","63","64"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        72: {
            title: "Blastopore",
            description: "DNA boosts Enzymes",
            cost: new Decimal(1500),
            unlocked() {return hasUpgrade("e", 71)},
            effect() {
                let eff = player.e.total.add(1).pow(4)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["71"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        73: {
            title: "Gastrula",
            description: "Finally: Keep enzyme upgrades",
            cost: new Decimal(3000),
            unlocked() {return hasUpgrade("e", 72)},
            branches: ["72"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        74: {
            title: "Neirula",
            description: "DNA boosts itself at a reduced rate",
            cost: new Decimal(10000),
            unlocked() {return hasUpgrade("e", 73)},
            effect() {
                let eff = player.e.total.add(1).pow(0.1)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["73"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        75: {
            title: "Embryo",
            description: "Flies Boost itself",
            cost: new Decimal(1e5),
            unlocked() {return hasUpgrade("e", 74)},
            effect() {
                let eff = player.points.add(1).pow(0.01)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["74"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        81: {
            title: "Fetus",
            description: "Habitats Boost DNA",
            cost: new Decimal(2e5),
            unlocked() {return hasUpgrade("e", 75)},
            effect() {
                let eff = player.h.points.add(1).pow(0.5)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["75"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        82: {
            title: "Mutated Newborn",
            description: "Unlock Mutations",
            cost: new Decimal(1e6),
            unlocked() {return hasUpgrade("e", 81)},
            branches: ["81"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        83: {
            title: "Atavisms",
            description: "Varieties Boost mRNA",
            cost: new Decimal(1e8),
            unlocked() {return hasUpgrade("e", 82)},
            effect() {
                let eff = Decimal.pow(1.5,player.v.points)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["82"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        84: {
            title: "Immunity Development 1",
            description: "Wings boost Enzymes at a reduced rate",
            cost: new Decimal(1e10),
            unlocked() {return hasUpgrade("e", 83)},
            effect() {
                let eff = player.w.points.add(1).pow(0.01)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["83"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        91: {
            title: "Immunity Development 2",
            description: "Wings boost PEGI 18 at a reduced rate",
            cost: new Decimal(1e13),
            unlocked() {return hasUpgrade("e", 84)},
            effect() {
                let eff = player.w.points.add(1).pow(0.015)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["81","84"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        92: {
            title: "Immunity Development 3",
            description: "Enzymes Boost PEGI 18 at a reduced rate",
            cost: new Decimal(2e14),
            unlocked() {return hasUpgrade("e", 91)},
            effect() {
                let eff = player.m.points.add(1).pow(0.03)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["91","82"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        93: {
            title: "Immunity Development 4",
            description: "DNA boosts PEGI 18",
            cost: new Decimal(3e17),
            unlocked() {return hasUpgrade("e", 92)},
            effect() {
                let eff = player.e.points.add(1).pow(1.5)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["92","83"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        94: {
            title: "Immunity Development 5",
            description: "mRNA boosts PEGI 18",
            cost: new Decimal(1e21),
            unlocked() {return hasUpgrade("e", 93)},
            effect() {
                let eff = player.u.mrna.add(1).pow(2)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["93"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        95: {
            title: "Leukocyte",
            description: "mRNA boosts enzymes",
            cost: new Decimal(5e22),
            unlocked() {return hasUpgrade("e", 94)},
            effect() {
                let eff = player.u.mrna.add(1).pow(1.4)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            branches: ["94"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        101: {
            title: "Diseases",
            description: "Unlock Virus layer",
            cost: new Decimal(2e26),
            unlocked() {return hasUpgrade("u", 31)},
            branches: ["91","92","93","94","95"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },

        102: {
            title: "Infectivity",
            description: "Boost infected flies based on DNA",
            cost: new Decimal(1e28),
            unlocked() {return hasUpgrade("e", 101)},
            branches: ["101"],
            effect() {
                let eff = player.e.points.add(1).log(1e10)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },

        103: {
            title: "Hijacking cells",
            description: "1.2x Virions",
            cost: new Decimal(1e32),
            unlocked() {return hasUpgrade("e", 102)},
            branches: ["102"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        104: {
            title: "Nucleus hacking",
            description: "Infected Flies boost Enzymes",
            cost: new Decimal(1e40),
            unlocked() {return hasUpgrade("e", 103)},
            branches: ["103"],
            effect() {
                let eff = player.vi.infectedFlies.add(1).pow(6)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        105: {
            title: "Sigmavirus",
            description: "Habitats Boost mRNA",
            cost: new Decimal(1e46),
            unlocked() {return hasUpgrade("e", 104)},
            branches: ["104"],
            effect() {
                let eff = player.h.points.add(1).pow(2.5)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        111: {
            title: "Mutated Virus",
            description: "Virions Boost PEGI 18",
            cost: new Decimal(1e60),
            unlocked() {return hasUpgrade("e", 105)},
            branches: ["101"],
            effect() {
                let eff = player.vi.virions.pow(0.07)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" }, 
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        112: {
            title: "Final of Evolution tree, But evolution never ends",
            description: "UNlock Symbiosis reset",
            cost: new Decimal(1e88),
            unlocked() {return hasUpgrade("e", 111)},
            branches: ["111"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
            }
        },
        121: {
            title: "Not final lol",
            description: "Your creature is ready to reproduce, But it died, giving you a new generation of stronger and even more fly eating creatures, Claire thinks you betrayed her for your pet, x1e13x DNA",
            cost: new Decimal("1e303"),
            unlocked() {return hasUpgrade("v", 11)},
            branches: ["111","112"],
            style: {
                "margin-right": "30px",
                "margin-bottom": "30px",
                "width": "300px"
            }
        },

    },
    hotkeys: [
        {key: "e", description: "E: Evolve for DNA", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasChallenge('h', 42) || player.e.total.gte(1) || player.m.points.gte("1e308")},
})

addLayer("u", {
    name: "mutation", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "U", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
            mrna: new Decimal(0), 
            rrna: new Decimal(0),
        }
    },
    color: "#4e00df",
    requires: new Decimal("1e6"), // Can be a function that takes requirement increases into account
    resource: "mutations", // Name of prestige currency
    baseResource: "DNA", // Name of resource prestige is based on
    baseAmount() {return player.e.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 1.5, // Prestige currency exponent
    branches: ["e"],
    base:10,
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1);
        return mult
    },

    mrnaGain() {
        let level = player.u.points;
        if (level.lte(0)) return new Decimal(0);
        
        let rate = Decimal.pow(5, level.sub(1));
        if (hasUpgrade("u", 11)) rate = rate.mul(upgradeEffect("u", 11));
        if (hasUpgrade("u", 12)) rate = rate.mul(3);
        if (hasUpgrade("u", 13)) rate = rate.mul(4);
        if (hasUpgrade("u", 14)) rate = rate.mul(6);
        if (hasUpgrade("u", 15)) rate = rate.mul(3);
        if (hasUpgrade("u", 16)) rate = rate.mul(upgradeEffect("u", 16));
        if (hasUpgrade("u", 21)) rate = rate.mul(upgradeEffect("u", 21));
        if (hasUpgrade("e", 83)) rate = rate.mul(upgradeEffect("e", 83));
        if (hasUpgrade("u", 24)) rate = rate.mul(upgradeEffect("u", 24));
        if (hasUpgrade("u", 25)) rate = rate.mul(upgradeEffect("u", 25));
        if (hasUpgrade("u", 31)) rate = rate.mul(3000);
        if (hasUpgrade("vi", 11)) rate = rate.mul(upgradeEffect("vi", 11));
        if (hasUpgrade("e", 105)) rate = rate.mul(upgradeEffect("e", 105));
        if (hasUpgrade("vi", 23)) rate = rate.mul(upgradeEffect("vi", 23));
        if (hasUpgrade('s', 11)) rate = rate.times(25);
        if (hasUpgrade("s", 22)) rate = rate.mul(upgradeEffect("s", 22));
        if (hasUpgrade("s", 36)) rate = rate.mul(upgradeEffect("s", 36));
        if (hasUpgrade("s", 43)) rate = rate.mul(upgradeEffect("s", 43));
        if (hasUpgrade("vi", 35)) rate = rate.mul(upgradeEffect("vi", 35));
        if (hasUpgrade("vi", 52)) rate = rate.mul(upgradeEffect("vi", 52));
        if (hasUpgrade("vi", 57)) rate = rate.mul("1e5");
        if (hasUpgrade("u", 33)) rate = rate.mul(500);
        if (hasUpgrade("u", 34)) rate = rate.mul(upgradeEffect("u", 34));
        if (hasUpgrade("u", 35)) rate = rate.mul(upgradeEffect("u", 35));
        if (hasUpgrade("u", 37)) rate = rate.mul(upgradeEffect("u", 37));
        if (hasUpgrade("u", 41)) rate = rate.mul(upgradeEffect("u", 41));

        return rate
    },
    doReset(resettingLayer) {
        let keep = [];


        if(hasMilestone('s',4)) keep.push("upgrades");
        if(hasMilestone('s',4)) keep.push("rrna");

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("u",keep)
        }
    },
    
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    // effect() {
	// 	return player.p.points.add(1).pow(0.9)
	// },
	// effectDescription() {
	// 	return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
	// },
    // passiveGeneration(){return hasMilestone("f",1)},
    row: 3, // Row the layer is in on the tree (0 is the first row)

    update(diff) {
        if (player.u.unlocked) {
            player.u.mrna = player.u.mrna.add(this.mrnaGain().mul(diff))
        }
        if (hasMilestone('ge', 2)) {
            let pendingGain = this.rRNAGain();
            
            if (pendingGain.gt(0)) {
                let passiveGain = pendingGain.mul(diff);
                player.u.rrna = player.u.rrna.add(passiveGain);
            }
        }
    },
    autoPrestige(){return hasMilestone('s',2)},
    resetsNothing(){return hasMilestone('s',2)},
    canBuyMax(){return hasMilestone('s',2)},

    tabFormat: [
        "main-display",
        "prestige-button",
        "blank",
        ["display-text", function() {
            return `You have <h2 style='color: #8A2BE2;'>${format(player.u.mrna)}</h2> mRNA 
                    <br><small>(+${format(layers.u.mrnaGain())}/sec based on mutations)</small>`
        }],
        ["display-text", function() {
            if(player.u.mrna.gte("1e308") || player.u.rrna.gt(0)) {
                return `You have <h3 style='color: #0066ff;'>${format(player.u.rrna)}</h3> rRNA` 
            } else {
                return ""
            }
        }],
        "blank",
        "upgrades",
        "clickables",
        "buyables"
    ],
    

    milestones: {},
    rRNAGain() {
        if (player.u.mrna.lt("1.79e308")) return new Decimal(0);

        let gain = player.u.mrna.div("1.79e308").add(1).pow(0.018);
        if (hasUpgrade('u', 42)) gain = gain.times(upgradeEffect("u", 42));
        if (hasUpgrade('s', 62)) gain = gain.times(upgradeEffect("s", 62));
        if (hasUpgrade('vi', 62)) gain = gain.times(upgradeEffect("vi", 62));
        if (hasUpgrade('s', 63)) gain = gain.times(upgradeEffect("s", 63));
        if (hasUpgrade('ge', 11)) gain = gain.times(5);
        if (hasUpgrade('ge', 13)) gain = gain.times(upgradeEffect("ge", 13));
        if (hasUpgrade('ge', 17)) gain = gain.times(upgradeEffect("ge", 17));
        if (hasUpgrade('ge', 35)) gain = gain.times(upgradeEffect("ge", 35));
        if (hasUpgrade('ge', 36)) gain = gain.times(upgradeEffect("ge", 36));
        gain = gain.times(tmp.ge.effect)

        return gain;
    },

    clickables: {
        11: {
            title: "Translate",
            display() {
                let gain = layers.u.rRNAGain();
                return `Reset Everything Symbiosis does to get <b>${format(gain)}</b> rRNA<br>
                        Requires at least 1.79e308 mRNA to reset`;
            },
            canClick() {
                return layers.u.rRNAGain().gte(1);
            },
            onClick() {
                let gain = layers.u.rRNAGain();

                player.u.rrna = player.u.rrna.add(gain);

                layerDataReset("vi",["upgrades","milestones","deadFlies"]);
                layerDataReset("e",["upgrades","milestones"]);
                layerDataReset("u",["upgrades","milestones","rrna"]);
                doReset("s",true)
                player.vi.infectedFlies = new Decimal(0);
                if(!hasMilestone('s',10)) {
                    player.vi.virions = new Decimal(1);
                } else if(hasMilestone('s',10)) {
                    player.vi.virions = new Decimal("1e800");
                }
                
                player.vi.timer = 0;
            },
            style: { "height": "200px", "width": "220px", "border-radius": "10px", "background-color": "#0066ff" },
            unlocked() {return hasMilestone("s",12)}
        },
    },

    upgrades:{
        11: {
            title: "Ribosome Acceleration",
            description: "mRNA generation is multiplied by total DNA.",
            cost: new Decimal(40),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.e.points.add(1).log10().add(1)
            },
            effectDisplay() { return `${format(this.effect())}x` }
        },
        12: {
            title: "Protein absorber",
            description: "mRNA boosts flies gain, 3x mRNA",
            cost: new Decimal(500),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.u.mrna.add(1).pow(2.5)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 11) },
        },
        13: {
            title: "+1 Eye",
            description: "mRNA boosts PEGI 18 Boosts gain, 4x mRNA ",
            cost: new Decimal("1.5e3"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.u.mrna.add(1).pow(2)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 12) },
        },
        14: {
            title: "Mitochondria inflation",
            description: "mRNA boosts enzymes gain, 6x mRNA ",
            cost: new Decimal("1e4"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.u.mrna.add(1).pow(2.2)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 13) },
        },
        15: {
            title: "Mitochondria inflation",
            description: "mRNA boosts DNA gain, 3x mRNA ",
            cost: new Decimal("5e4"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.u.mrna.add(1).pow(0.08)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 14) },
        },
        16: {
            title: "RNA twist",
            description: "mRNA boosts itself",
            cost: new Decimal("5e5"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.u.mrna.add(1).pow(0.14)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 15) },
        },
        17: {
            title: "Second stomach",
            description: "Enzymes boost itself",
            cost: new Decimal("2e6"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.m.points.add(1).pow(0.05)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 16) },
        },
        21: {
            title: "Endogenesis",
            description: "Flies boost mRNA at a hyper reduced rate",
            cost: new Decimal("1e8"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.points.add(1).log("1.79e308")
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 17) },
        },
        22: {
            title: "Thymine",
            description: "Wings Boost DNA at a hyper reduced rate",
            cost: new Decimal("5e9"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.w.points.add(1).log("1e600")
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 21) },
        },
        23: {
            title: "Uracil",
            description: "mRNA boosts wings",
            cost: new Decimal("1.5e11"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.u.mrna.add(1).pow(1.6)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 22) },
        },
        24: {
            title: "Cytosine",
            description: "Farms Boost mRNA gain",
            cost: new Decimal("2.5e11"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.f.points.add(1).pow(0.6)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 23) },
        },
        25: {
            title: "Guanine",
            description: "PEGI 18 Boost mRNA gain",
            cost: new Decimal("1e13"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.p.points.add(1).log("1.79e308")
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 24) },
        },
        26: {
            title: "Phosphate",
            description: "Mutations Boost DNA gain",
            cost: new Decimal("1e15"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return Decimal.pow(2,player.u.points)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 25) },
        },
        27: {
            title: "Z chromosome",
            description: "Mutations Boost Flies",
            cost: new Decimal("2e16"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return Decimal.pow(1e8,player.u.points)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("u", 26) },
        },
        31: {
            title: "Mutation leads to creation of Virus",
            description: "1st Upgrade to unlock Virus layer,x3000 mRNA",
            cost: new Decimal("3e17"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            unlocked() { return hasUpgrade("e", 95) },
        },
        32: {
            title: "Mutation Virus",
            description: "Enzymes Boost Infected Flies",
            cost: new Decimal("1e44"),
            currencyDisplayName: "mRNA",
            currencyInternalName: "mrna",
            currencyLocation() { return player.u },
            effect() {
                return player.m.points.log("1e308")
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() { return hasUpgrade("e", 111) },
        },
        33: {
            title: "Ribosome Inflation",
            description: "x500 mRNA",
            cost: new Decimal("1"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.u },
            unlocked() {return hasMilestone("s", 12)}
        },
        34: {
            title: "Protein Emitter",
            description: "mRNA boosts itself",
            cost: new Decimal("2"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.mrna.add(1).pow(0.015)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",33)}
        },
        35: {
            title: "x2 Eyes",
            description: "Nutrients boost mRNA",
            cost: new Decimal("5"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.s.nutrients.add(1).pow(0.23)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",34)}
        },
        36: {
            title: "Mitochondria explosion",
            description: "x1e9 DNA",
            cost: new Decimal("9"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",35)}
        },
        37: {
            title: "Mitochondria explosion",
            description: "Dead Flies Boost mRNA",
            cost: new Decimal("18"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(0.7);
                eff = softcap(eff,new Decimal(1e16),0.15)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",36)}
        },
        41: {
            title: "RNA shattering",
            description: "rRNA boosts mRNA",
            cost: new Decimal("30"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.rrna.add(1).pow(10);
                eff = softcap(eff,new Decimal(4e3),0.15)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",37)}
        },
        42: {
            title: "Tenth Stomach",
            description: "rRNA boosts itself",
            cost: new Decimal("50"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.rrna.add(1).pow(0.3);
                eff = softcap(eff,new Decimal(1e5),0.15)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",41)}
        },
        43: {
            title: "Ectogenesis",
            description: "rRNA boosts Dead Flies",
            cost: new Decimal("200"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.rrna.add(1).pow(0.2);
                eff = softcap(eff,new Decimal(1e5),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",42)}
        },
        44: {
            title: "ThyThymine",
            description: "rRNA boosts Nutrients",
            cost: new Decimal("300"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.rrna.add(1).pow(0.4);
                eff = softcap(eff,new Decimal(1e5),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",43)}
        },
        45: {
            title: "HexafluoUracilide",
            description: "xF1.78e308 Flies(jk), x10 nutrients",
            cost: new Decimal("400"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",44)}
        },
        46: {
            title: "Megacytosine",
            description: "x10 Dead Flies",
            cost: new Decimal("20000"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",45)}
        },
        47: {
            title: "Gigaguanine",
            description: "rRNA boosts DNA",
            cost: new Decimal("1.5e5"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.rrna.add(1).pow(11);
                eff = softcap(eff,new Decimal(1e6),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",46)}
        },
        51: {
            title: "Sulphate",
            description: "Dead Flies Boost DNA",
            cost: new Decimal("1e7"),
            currencyDisplayName: "rRNA",
            currencyInternalName: "rrna",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'blue'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(1.6);
                eff = softcap(eff,new Decimal(1e25),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.u },
            unlocked() {return hasUpgrade("u",47)}
        },
    },
    hotkeys: [
        {key: "u", description: "U: Mutate yourself", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasUpgrade('e', 82) || player.u.points.gte(1)},
})
addLayer("vi", {
    name: "Virus",
    symbol: "VI",
    row: 3,
    position: 2,
    color: "#eb1da6",
    type: "static",

    resource: "Virus Strains",
    baseResource: "mRNA",
    baseAmount() { return player.u ? player.u.mrna : new Decimal(0) },
    requires: new Decimal(1e21),
    base: 10000,
    exponent: 1.6,
    branches: ["e"],

    layerShown() {
        return hasUpgrade("e",101)
    },

    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
            virions: new Decimal(1),
            infectedFlies: new Decimal(0),
            deadFlies: new Decimal(0),
            timer: 0,
        }
    },

    virionMult() {
        if (!player.vi || !player.vi.unlocked) return new Decimal(1);
        let mult = new Decimal(1.05);

        let buyableLevel = getBuyableAmount("vi", 11);
        mult = mult.add(buyableLevel.mul(0.03));

        let flyBonus = player.vi.infectedFlies.add(1).log10().mul(0.1);
        mult = mult.add(flyBonus);

        if (player.vi.points.gte(1)) {
            mult = mult.mul(Decimal.pow(1.17, player.vi.points));
        }
        if (hasUpgrade("vi", 15)) mult = mult.mul(1.15);
        if (hasUpgrade("e", 103)) mult = mult.mul(1.2);
        if (hasUpgrade("vi", 24)) mult = mult.mul(1.3);
        if (hasUpgrade("vi", 25)) mult = mult.mul(1.35);
        if (hasUpgrade('s', 11)) mult = mult.times(2);
        if (hasUpgrade('s', 16)) mult = mult.times(1.4);
        if (hasUpgrade('s', 22)) mult = mult.times(1.5);
        if (hasUpgrade('s', 25)) mult = mult.times(1.6);
        if (hasUpgrade('s', 32)) mult = mult.times(1.932);
        if (hasUpgrade('s', 35)) mult = mult.times(1.7);
        if (hasUpgrade('s', 42)) mult = mult.times(2);
        if (hasUpgrade('s', 45)) mult = mult.times(2.2);
        if (hasUpgrade('vi', 32)) mult = mult.times(2);
        if (hasUpgrade('vi', 34)) mult = mult.times(2);

        mult = softcap(mult, new Decimal(1.5), 0.4, "pow");

        return mult;
    },

    replicationInterval() {
        if (hasUpgrade('s',24)) return 0.07;
        let baseInterval = 2.0
        let buyableLevel = getBuyableAmount("vi", 12)
        
        let interval = baseInterval / (1 + buyableLevel.toNumber() * 0.25)
        return Math.max(0.1, interval)
    },

    update(diff) {
        if (!player.vi || !player.vi.unlocked) return

        player.vi.timer += diff
        let interval = this.replicationInterval()

        if (player.vi.timer >= interval) {
            let ticks = Math.floor(player.vi.timer / interval)
            player.vi.timer %= interval

            let mult = this.virionMult()

            let current = player.vi.virions

            if (current.gte("1e2000")) {
                mult = mult.pow(0)
            }else if (current.gte("1e1000")) {
                let over = current.log10().sub(1000).max(0).toNumber()
                let exp = Math.max(0.0005, 0.01 / (1 + over * 0.004))
                mult = mult.pow(exp)
            }else if (current.gte("1.79e308")  && !hasUpgrade("vi",41)) {
                if (!hasUpgrade('s',41)){
                    mult = mult.pow(0.14)
                } else if (!hasUpgrade("vi",33)) {
                    mult = mult.pow(0.25)
                } else {
                    mult = mult.pow(0.4)
                };
            } else if (current.gte("1e100")  && !hasUpgrade("vi",41)) {
                if (!hasUpgrade("vi",33)) {
                    mult = mult.pow(0.25)
                } else {
                    mult = mult.pow(0.4)
                };
            } else if (current.gte("1e50")  && !hasUpgrade("vi",41)) {
                mult = mult.pow(0.5)
            }

            player.vi.virions = current.mul(mult.pow(ticks));
        }
        if (hasUpgrade('s', 16)) {
            if (layers.vi.buyables[11].canAfford()) {
                layers.vi.buyables[11].buyMax()
            }
        if (layers.vi.buyables[12].canAfford()) {
                layers.vi.buyables[12].buyMax()
            }
        }
        if (hasMilestone('s', 3)) {
            let pendingGain = this.getInfectedFliesGain();
            
            if (pendingGain.gt(0)) {
                let passiveGain = pendingGain.mul(diff);
                player.vi.infectedFlies = player.vi.infectedFlies.add(passiveGain);
            }
        }
    },

    getInfectedFliesGain() {
        if (player.vi.virions.lt(50)) return new Decimal(0);

        let gain = player.vi.virions.add(1).pow(0.02);
        if (hasUpgrade('e', 102)) gain = gain.times(upgradeEffect("e", 102));
        if (hasUpgrade('u', 32)) gain = gain.times(upgradeEffect("u", 32));
        if (hasUpgrade('s', 11)) gain = gain.times(15);
        if (hasUpgrade('s', 31)) gain = gain.times(upgradeEffect("s", 31));
        if (hasUpgrade('s', 45)) gain = gain.times(1000);
        if (hasUpgrade('vi', 31)) gain = gain.times(1000);
        if (hasUpgrade('vi', 34)) gain = gain.times(1000);
        if (hasUpgrade('vi', 35)) gain = gain.times(1000);
        if (hasUpgrade('vi', 37)) gain = gain.times(upgradeEffect("vi", 37));
        if (hasUpgrade('vi', 41)) gain = gain.times(100);
        if (hasUpgrade('vi', 42)) gain = gain.times(10000);
        if (hasUpgrade('s', 51)) gain = gain.times(1000);
        if (hasUpgrade('s', 52)) gain = gain.times(upgradeEffect("s", 52));
        if (hasUpgrade('vi', 47)) gain = gain.times(10000);
        if (hasUpgrade('s', 61)) gain = gain.times(upgradeEffect("s", 61));
        if (hasUpgrade('vi', 56)) gain = gain.times(10000);
        if (hasUpgrade('vi', 61)) gain = gain.times(upgradeEffect("vi", 61));

        return gain;
    },

    getDeadFliesGain() {
        if (player.vi.infectedFlies.lt(1e53)) return new Decimal(0);

        let gain = player.vi.infectedFlies.div("1e53").pow(0.1);
        if (hasMilestone('s', 9)) gain = gain.times(2);
        if (hasUpgrade('s', 54)) gain = gain.times(3);
        if (hasUpgrade('s', 56)) gain = gain.times(upgradeEffect("s", 56));
        if (hasUpgrade('vi', 54)) gain = gain.times(upgradeEffect("vi",54));
        if (hasUpgrade('u', 43)) gain = gain.times(upgradeEffect("u",43));
        if (hasUpgrade('u', 46)) gain = gain.times(10);
        if (hasUpgrade('s', 63)) gain = gain.times(upgradeEffect("s", 63));
        if (hasUpgrade('ge', 12)) gain = gain.times(4);
        if (hasUpgrade('ge', 14)) gain = gain.times(upgradeEffect("ge", 14));
        if (hasUpgrade('ge', 22)) gain = gain.times(upgradeEffect("ge", 22));

        return gain;
    },

    clickables: {
        11: {
            title: "Infect Flies",
            display() {
                let gain = layers.vi.getInfectedFliesGain();
                return `Reset Virions and Buyables to harvest <b>${format(gain)}</b> Infected Flies.<br>
                        Requires at least 50 Virions to reset`;
            },
            canClick() {
                return layers.vi.getInfectedFliesGain().gte(1);
            },
            onClick() {
                let gain = layers.vi.getInfectedFliesGain();

                player.vi.infectedFlies = player.vi.infectedFlies.add(gain);


                player.vi.virions = new Decimal(1);
                player.vi.timer = 0;
                setBuyableAmount("vi", 11, new Decimal(0));
                setBuyableAmount("vi", 12, new Decimal(0));
            },
            style: { "height": "80px", "width": "220px", "border-radius": "8px", "background-color": "#9900ff" }
        },
        12: {
            title: "Kill Flies",
            display() {
                let gain = layers.vi.getDeadFliesGain();
                return `Reset Everything Symbiosis does to get <b>${format(gain)}</b> Dead Flies.<br>
                        Requires at least 1e53 Infected Flies to reset`;
            },
            canClick() {
                return layers.vi.getDeadFliesGain().gte(1);
            },
            onClick() {
                let gain = layers.vi.getDeadFliesGain();

                player.vi.deadFlies = player.vi.deadFlies.add(gain);

                layerDataReset("vi",["upgrades","milestones","deadFlies"]);
                layerDataReset("e",["upgrades","milestones"]);
                layerDataReset("u",["upgrades","milestones","rrna"]);
                doReset("s",true)
                player.vi.infectedFlies = new Decimal(0);
                if(!hasMilestone('s',10)) {
                    player.vi.virions = new Decimal(1);
                } else if(hasMilestone('s',10)) {
                    player.vi.virions = new Decimal("1e800");
                }
                
                player.vi.timer = 0;
                setBuyableAmount("vi", 11, new Decimal(0));
                setBuyableAmount("vi", 12, new Decimal(0));
            },
            style: { "height": "80px", "width": "220px", "border-radius": "8px", "background-color": "#c70000c9" },
            unlocked() {return hasMilestone("s",8)}
        }
    },
    doReset(resettingLayer) {
        let keep = [];

        if(hasMilestone('s',4)) keep.push("upgrades");
        if(hasMilestone('s',4)) keep.push("deadFlies");

        if(layers[resettingLayer].row > this.row) {
            layerDataReset("vi",keep)
            if(hasMilestone("s",11)){
                player.vi.virions = new Decimal("1e800");
            }
        }
    },

    buyables: {
        11: {
            title: "Mutagenic Strain",
            cost(x) { return new Decimal(10).mul(Decimal.pow(10, x)) },
            display() {
                return `Increases Virion replication rate.<br>
                        Current: +${format(getBuyableAmount("vi", 11).mul(3))}%/tick<br>
                        Cost: <b>${format(this.cost())}</b> Virions`
            },
            canAfford() { return player.vi.virions.gte(this.cost()) },
            buy() {
                player.vi.virions = player.vi.virions.sub(this.cost())
                setBuyableAmount("vi", 11, getBuyableAmount("vi", 11).add(1))
            },
            buyMax() {
                if (!this.canAfford()) return
                let v = player.vi.virions
                let targetLevel = v.div(10).log10().floor().add(1)
                
                if (targetLevel.gt(getBuyableAmount("vi", 11))) {
                    setBuyableAmount("vi", 11, targetLevel)
                }
            }
        },
        12: {
            title: "Rapid Incubation",
            cost(x) { return new Decimal(25).mul(Decimal.pow(25, x)) },
            display() {
                return `Reduces replication interval.<br>
                        Current: every <b>${format(layers.vi.replicationInterval(), 2)}s</b><br>
                        Cost: <b>${format(this.cost())}</b> Virions`
            },
            canAfford() { return player.vi.virions.gte(this.cost()) },
            buy() {
                player.vi.virions = player.vi.virions.sub(this.cost())
                setBuyableAmount("vi", 12, getBuyableAmount("vi", 12).add(1))
            },
            buyMax() {
                if (!this.canAfford()) return
                let v = player.vi.virions
                let targetLevel = v.div(25).log(25).floor().add(1)
                
                if (targetLevel.gt(getBuyableAmount("vi", 12))) {
                    setBuyableAmount("vi", 12, targetLevel)
                }
            }
        },
    },

    onPrestige(gain) {
        if(!hasMilestone('s',1)) {
            player.vi.virions = new Decimal(1)
            player.vi.infectedFlies = new Decimal(0)
            player.vi.timer = 0
            setBuyableAmount("vi", 11, new Decimal(0))
            setBuyableAmount("vi", 12, new Decimal(0))
        }

    },

    upgrades: {
        11: {
            title: "mRNA infection",
            description: "Boost mRNA based on virions",
            cost: new Decimal(10),
            currencyDisplayName: "Infected Flies",
            currencyInternalName: "infectedFlies",
            currencyLocation() { return player.vi },
            effect() {
                return player.vi.virions.add(1).log(4).max(1)
            },
            effectDisplay() { return `${format(this.effect())}x` }
        },
        12: {
            title: "Infecting Flies",
            description: "Virions boost flies",
            cost: new Decimal(60),
            currencyDisplayName: "Infected Flies",
            currencyInternalName: "infectedFlies",
            currencyLocation() { return player.vi },
            effect() {
                let eff = player.vi.virions.add(1).pow(0.3).max(1)
                eff = softcap(eff,new Decimal(1e100),0.4)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 11)}
        },
        13: {
            title: "Contaminating PEGI 18",
            description: "Virions boost PEGI 18",
            cost: new Decimal("1e100"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            effect() {
                let eff = player.vi.virions.add(1).pow(0.31).max(1)
                eff = softcap(eff,new Decimal(1e100),0.4)
                return eff
                
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 12)}
        },
        14: {
            title: "Infection stimulates eating",
            description: "Infected flies boost flies",
            cost: new Decimal(1000),
            currencyDisplayName: "Infected Flies",
            currencyInternalName: "infectedFlies",
            currencyLocation() { return player.vi },
            effect() {
                return player.vi.infectedFlies.add(1).pow(6).max(1)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 13)}
        },
        15: {
            title: "Spreading through Birds",
            description: "1.15x Virions",
            cost: new Decimal("2e4"),
            currencyDisplayName: "Infected Flies",
            currencyInternalName: "infectedFlies",
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 14)}
        },
        16: {
            title: "Bypassing immunity",
            description: "Virions boost DNA",
            cost: new Decimal("1e250"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            effect() {
                return player.vi.virions.add(1).log(10000).max(1)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 15)}
        },
        17: {
            title: "RNA based virus",
            description: "Infected Flies boost mRNA",
            cost: new Decimal("1e340"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            effect() {
                return player.vi.infectedFlies.add(1).pow(0.3)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 16)}
        },
        21: {
            title: "Transmission",
            description: "mRNA boosts DNA",
            cost: new Decimal("1e8"),
            currencyDisplayName: "Infected Flies",
            currencyInternalName: "infectedFlies",
            currencyLocation() { return player.vi },
            effect() {
                return player.u.mrna.add(1).pow(0.1)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 17)}
        },
        22: {
            title: "Transmission by animals",
            description: "DNA boosts PEGI 18",
            cost: new Decimal("1e11"),
            currencyDisplayName: "Infected Flies",
            currencyInternalName: "infectedFlies",
            currencyLocation() { return player.vi },
            effect() {
                return player.e.points.add(1).pow(0.7)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 21)}
        },
        23: {
            title: "Transmission by insects",
            description: "Infected Flies Boost mRNA",
            cost: new Decimal("1e730"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            effect() {
                return player.vi.infectedFlies.add(1).pow(0.4)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 22)}
        },
        24: {
            title: "Next layer is close",
            description: "1.3x Vririon Replication",
            cost: new Decimal("4"),
            unlocked() {return hasUpgrade("vi", 23)}
        },
        25: {
            title: "Waiting for viruses is tedious so get a boost",
            description: "1.35x Replication",
            cost: new Decimal("1e450"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 24)}
        },
        26: {
            title: "Virions triad",
            description: "Virions boost Wings",
            cost: new Decimal("1e600"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            effect() {
                return player.vi.virions.add(1).pow(0.08)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 25)}
        },
        27: {
            title: "Virions triad",
            description: "DNA boosts itself",
            cost: new Decimal("1e850"),
            currencyDisplayName: "Virions",
            currencyInternalName: "virions",
            currencyLocation() { return player.vi },
            effect() {
                let eff = player.e.points.add(1).pow(0.1)
                eff = softcap(eff,new Decimal(1e8),0.4)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("vi", 25)}
        },
        31: {
            title: "First blood",
            description: "x1000 Infected Flies",
            cost: new Decimal("1"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasMilestone("s", 8)}
        },
        32: {
            title: "Lethality",
            description: "x2 Replication",
            cost: new Decimal("2"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 31)}
        },
        33: {
            title: "Agony",
            description: "Weaken Tier 3 softcap even more",
            cost: new Decimal("3"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 32)}
        },
        34: {
            title: "Pain",
            description: "x1000 IF and 2x Replication",
            cost: new Decimal("6"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 33)}
        },
        35: {
            title: "Suffer",
            description: "Dead Flies Boost mRNA and x1000 Infected Flies",
            cost: new Decimal("10"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(2)
                eff = softcap(eff,new Decimal(1e16),0.3)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 34)}
        },
        36: {
            title: "Hunger Pain",
            description: "Dead Flies boost nutrients",
            cost: new Decimal("15"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 35)}
        },
        37: {
            title: "Ache",
            description: "Dead flies boost Infected Flies",
            cost: new Decimal("20"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(1.1)
                eff = softcap(eff,new Decimal(1e5),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 36)}
        },
        41: {
            title: "Death",
            description: "Remove Tier 1,2,3 softcaps, 100x IF",
            cost: new Decimal("30"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 37)}
        },
        42: {
            title: "Finish him",
            description: "x1e4 Infected Flies",
            cost: new Decimal("100"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 41)}
        },
        43: {
            title: "FATALITY",
            description: "x1e5 DNA",
            cost: new Decimal("200"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 42)}
        },
        44: {
            title: "Mortality",
            description: "Dead Flies boost DNA",
            cost: new Decimal("5000"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(1.2)
                eff = softcap(eff,new Decimal(1e10),0.3)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasMilestone("s",9)}
        },
        45: {
            title: "Casualty",
            description: "20x Nutrients",
            cost: new Decimal("12000"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 44)}
        },
        46: {
            title: "Dissolution",
            description: "x1e10 DNA",
            cost: new Decimal("150000"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 45)}
        },
        47: {
            title: "Succumb",
            description: "x1e4 Infected Flies",
            cost: new Decimal("160000"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 46)}
        },
        51: {
            title: "Ruin",
            description: "Dead Flies boost Enzymes",
            cost: new Decimal("5e6"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(15)
                eff = softcap(eff,new Decimal(1e15),1)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 47)}
        },
        52: {
            title: "Destroy",
            description: "Dead Flies boost mRNA",
            cost: new Decimal("4e6"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(1.5)
                eff = softcap(eff,new Decimal(1e15),0.5)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 51)}
        },
        53: {
            title: "Annihilate",
            description: "Dead Flies boost DNA",
            cost: new Decimal("3e6"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(1.7)
                eff = softcap(eff,new Decimal(1e15),0.5)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 52)}
        },
        54: {
            title: "Pulverize",
            description: "Symbionts Boost Dead FLies",
            cost: new Decimal("2e7"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = Decimal.pow(1.11, player.s.points)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 53)}
        },
        55: {
            title: "Shatter",
            description: "x1e9 DNA",
            cost: new Decimal("9e7"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 54)}
        },
        56: {
            title: "Cadaver",
            description: "Don't you feel remorseful about killing flies? x1e4 Infected Flies and x1e5 DNA",
            cost: new Decimal("5e8"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 55)}
        },
        57: {
            title: "Maul",
            description: "x1e5 DNA and x1e5 mRNA",
            cost: new Decimal("1.5e9"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 56)}
        },
        61: {
            title: "Terminate",
            description: "rRNA Boost Infected Flies",
            cost: new Decimal("2.5e12"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.u.rrna.add(1).pow(2)
                eff = softcap(eff,new Decimal(1e7),0.1)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 57)}
        },
        62: {
            title: "Expire",
            description: "Dead Flies Boost rRNA",
            cost: new Decimal("1.5e13"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            effect() {
                let eff = player.vi.deadFlies.add(1).pow(0.05)
                eff = softcap(eff,new Decimal(1e100),0.1)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 61)}
        },
        63: {
            title: "Pass away",
            description: "x1e15 DNA",
            cost: new Decimal("5e15"),
            currencyDisplayName: "Dead Flies",
            currencyInternalName: "deadFlies",
            style: function(){
                if (hasUpgrade(this.layer, this.id)) {
                    return {'background': 'red'}
                } else {
                    return
                }
            },
            currencyLocation() { return player.vi },
            unlocked() {return hasUpgrade("vi", 62)}
        },
    },
    autoPrestige(){return hasMilestone('s',4)},
    resetsNothing(){return hasMilestone('s',4)},
    canBuyMax(){return hasMilestone('s',4)},

    tabFormat: [
        "main-display",
        "prestige-button",
        "blank",
        ["display-text", function() {
                let mult = layers.vi.virionMult();
                let v = player.vi.virions;
                let softcapText = "";
                let replicasoftcap = "softcapped";
                if (v.gte("1e2000")) {
                    softcapText = " <span style='color: #ff00c8; font-size: 12px;'>(Hardcap past this point, Virus is out of control)</span>"
                }else if (v.gte("1e1000")) {
                    softcapText = " <span style='color: #ff006a; font-size: 12px;'>(Tier 4 Softcap past 1e1000, It becomes stronger the more virions you have)</span>"
                } else if (v.gte("1.79e308") && !hasUpgrade("vi",41)) {
                    softcapText = " <span style='color: #ff2222; font-size: 12px;'>(Tier 3 Softcap past 1e308)</span>"
                } else if (v.gte("1e100") && !hasUpgrade("vi",41)) {
                    softcapText = " <span style='color: #ff8800; font-size: 12px;'>(Tier 2 Softcap past 1e100)</span>"
                } else if (v.gte("1e50") && !hasUpgrade("vi",41)) {
                    softcapText = " <span style='color: #ffff44; font-size: 12px;'>(Tier 1 Softcap past 1e50)</span>"
                }

                if(mult.gte(1.5)) {
                    replicasoftcap = "softcapped"
                }

                return `You have <h2 style='color: #cd32c0;'>${format(v)}</h2> Virions ${softcapText}
                        <br><small>(Replicates ${format(mult)}x every ${format(layers.vi.replicationInterval(), 2)}s) at 1.5x replication is softcapped</small>`
        }],
        "blank",
        ["display-text", function() {
            return `You have <h3 style='color: #9900ff;'>${format(player.vi.infectedFlies)}</h3> Infected Flies`
        }],
        ["display-text", function() {
            if(player.vi.infectedFlies.gte("1e53") || player.vi.deadFlies.gt(0)) {
                return `You have <h3 style='color: #8b0000;'>${format(player.vi.deadFlies)}</h3> Dead Flies` 
            } else {
                return ""
            }
        }],
        "blank",
        "clickables",
        "blank",
        "buyables",
        "upgrades"
    ],
    hotkeys: [
        {key: "i", description: "I: Get new virus strain", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
})

addLayer("s", {
    name: "symbiosis", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "S", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
            nutrients: new Decimal(0), 
        }
    },
    color: "#51fd93",
    requires: new Decimal("1e95"), // Can be a function that takes requirement increases into account
    resource: "symbionts", // Name of prestige currency
    baseResource: "DNA", // Name of resource prestige is based on
    baseAmount() {return player.e.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 1.4, // Prestige currency exponent
    branches: ["u","vi"],
    base:1e20,
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1);
        return mult
    },

    nutGain() {
        let level = player.s.points;
        if (level.lte(0)) return new Decimal(0);
        
        let rate = Decimal.pow(10, level.sub(1));
        if(hasUpgrade('s',16)) rate = rate.mul(2);
        if(hasUpgrade('s',21)) rate = rate.mul(10);
        if(hasUpgrade('s',23)) rate = rate.mul(1.7);
        if(hasUpgrade('s',26)) rate = rate.mul(5);
        if(hasUpgrade('s',34)) rate = rate.mul(10);
        if(hasUpgrade('s',45)) rate = rate.mul(3);
        if(hasUpgrade('vi',36)) rate = rate.mul(upgradeEffect("vi", 36));
        if(hasUpgrade('vi',45)) rate = rate.mul(20);
        if(hasUpgrade('u',44)) rate = rate.mul(upgradeEffect("u", 44));
        if(hasUpgrade('u',45)) rate = rate.mul(10);

        return rate
    },
    
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    // effect() {
	// 	return player.p.points.add(1).pow(0.9)
	// },
	// effectDescription() {
	// 	return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
	// },
    // passiveGeneration(){return hasMilestone("f",1)},
    row: 4, // Row the layer is in on the tree (0 is the first row)

    update(diff) {
        if (player.s.unlocked) {
            player.s.nutrients = player.s.nutrients.add(this.nutGain().mul(diff))
        }
    },

    tabFormat: [
        "main-display",
        "prestige-button",
        "blank",
        ["display-text", function() {
            return `You have <h2 style='color: #2be296;'>${format(player.s.nutrients)}</h2> Shared Nutrients
                    <br><small>(+${format(layers.s.nutGain())}/sec based on Symbionts)</small>`
        }],
        "blank",
        "milestones",
        "blank",
        "upgrades",
    ],
    

    milestones: {
        1: {
            requirementDescription: "First symbiont",
            done() { return player.s.points.gte(1) },
            effectDescription: "A symbiont keeps your flies,farms,PEGI 18 Boosts,enzymes automation,, Virus Strain doesn't reset Virus content. Good for start",
        },
        2: {
            requirementDescription: "2 symbionts",
            done() { return player.s.points.gte(2) },
            effectDescription: "Automate Mutations and they reset nothing",
            unlocked() { return hasMilestone("s",1) },
        },
        3: {
            requirementDescription: "3 symbionts",
            done() { return player.s.points.gte(3) },
            effectDescription: "Generate 100% of Infected Flies per second, And autobuy Evolution Tree",
            unlocked() { return hasMilestone("s",2) },
        },
        4: {
            requirementDescription: "4 symbionts",
            done() { return player.s.points.gte(4) },
            effectDescription: "Keep Mutation and Virus Ugrades Also auto Virus Strains, OP isn't it? The magic of symbiosis",
            unlocked() { return hasMilestone("s",3) },
        },
        5: {
            requirementDescription: "5 symbionts",
            done() { return player.s.points.gte(5) },
            effectDescription: "Generate 100% of DNA per second",
            unlocked() { return hasMilestone("s",4) },
        },
        6: {
            requirementDescription: "6 symbionts",
            done() { return player.s.points.gte(6) },
            effectDescription: "Unlock more upgrades",
            unlocked() { return hasMilestone("s",5) },
        },
        7: {
            requirementDescription: "7 symbionts",
            done() { return player.s.points.gte(7) },
            effectDescription: "x1e10 DNA",
            unlocked() { return hasMilestone("s",6) },
        },
        8: {
            requirementDescription: "9 symbionts",
            done() { return player.s.points.gte(9) },
            effectDescription: "Unlock Fatality reset in virus, Plague tree reference",
            unlocked() { return hasMilestone("s",7) },
        },
        9: {
            requirementDescription: "10 symbionts",
            done() { return player.s.points.gte(10) },
            effectDescription: "Unlock more Nutrients and Dead Flies upgrades also 2x Dead Flies",
            unlocked() { return hasMilestone("s",8) },
        },
        10: {
            requirementDescription: "12 symbionts",
            done() { return player.s.points.gte(12) },
            effectDescription: "Start Fatality reset with 1e800 Virions",
            unlocked() { return hasMilestone("s",9) },
        },
        11: {
            requirementDescription: "14 symbionts",
            done() { return player.s.points.gte(14) },
            effectDescription: "Start Symbiosis reset with 1e800 Virions",
            unlocked() { return hasMilestone("s",10) },
        },
        12: {
            requirementDescription: "15 symbionts",
            done() { return player.s.points.gte(15) },
            effectDescription: "Unlock Translation reset in Mutation",
            unlocked() { return hasMilestone("s",11) },
        },
        13: {
            requirementDescription: "20 symbionts",
            done() { return player.s.points.gte(20) },
            effectDescription: "Unlock Genetic Engineering layer. Good luck!",
            unlocked() { return hasMilestone("s",12) },
        },
        14: {
            requirementDescription: "25 symbionts",
            done() { return player.s.points.gte(25) },
            effectDescription: "Unlock Tiers in Genetic Engineering",
            unlocked() { return hasMilestone("s",13) },
        },
        15: {
            requirementDescription: "35 symbionts",
            done() { return player.s.points.gte(35) },
            effectDescription: "ENDGAME! Past that point isn't balanced",
            unlocked() { return hasMilestone("s",14) },
        },
    },

    upgrades:{
        11: {
            title: "The beggining of Symbiosis should be strong",
            description: "^1.02 Flies, ^1.02 PEGI 18 Boosts, ^1.01 Enzymes, x10 DNA, 25x mRNA, x2 Replication, x15 Infected Flies",
            cost: new Decimal(10),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s ? player.s : player },
        },
        12: {
            title: "Why do i forget to boost wings?",
            description: "Nutrients Boosts wings",
            cost: new Decimal(20),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s ? player.s : player },
            effect() {
                return player.s.nutrients.add(1).pow(4.5)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",11)}
        },
        13: {
            title: "Anyways lets automate habitats, they are frustrating lol",
            description: "Auto Habitats and keep their challenges",
            cost: new Decimal(40),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",12)}
        },
        14: {
            title: "Symbiont makes compost",
            description: "Nutrients Boost PEGI 18 Boosts",
            cost: new Decimal(50),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
                        effect() {
                return player.s.nutrients.add(1).pow(6)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",13)}
        },
        15: {
            title: "Sharing DNA",
            description: "Nutrients Boost DNA",
            cost: new Decimal(75),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.s.nutrients.add(1).pow(0.7)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",14)}
        },
        16: {
            title: "Virus Automation",
            description: "Autobuy Virus Buyables, + they spend nothing also 1.4x replication, 2x Nutrients",
            cost: new Decimal(120),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",15)}
        },
        21: {
            title: "Condensed nutrients",
            description: "x10 Nutrients",
            cost: new Decimal(150),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",16)}
        },
        22: {
            title: "Mutating Symbiont",
            description: "Nutrients boost mRNA, also get 1.5x replication",
            cost: new Decimal(700),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.s.nutrients.add(1).pow(0.8)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",21)}
        },
        23: {
            title: "You should get 2nd Symbiont",
            description: "Nutrients Boost Enzymes, + Auto Varieties,1.7x Nutrients",
            cost: new Decimal(3000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.s.nutrients.add(1).pow(4)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",22)}
        },
        24: {
            title: "Virus acceleration",
            description: "Virus now always have an interval of 0.07s yup faster than max",
            cost: new Decimal(5000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",23)}
        },
        25: {
            title: "Virus Inflation",
            description: "x1.6 Replication",
            cost: new Decimal(6000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",24)}
        },
        26: {
            title: "Nutritious Evolution",
            description: "Nutrients Boost DNA + x5 Nutrients",
            cost: new Decimal(4000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.s.nutrients.add(1).pow(0.9)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",25)}
        },
        31: {
            title: "RNA virus type",
            description: "mRNA boosts Infected Flies",
            cost: new Decimal(15000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.u.mrna.add(1).pow(0.15)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",26)}
        },
        32: {
            title: "Virus is too timewally",
            description: "1.98743x replication",
            cost: new Decimal(150000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",31)}
        },
        33: {
            title: "LORE in a game where you eat flies?",
            description: "Gerald gives you a boost, basically Flies Boost DNA",
            cost: new Decimal(200000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.points.add(1).pow(0.0005)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",32)}
        },
        34: {
            title: "Lore drop",
            description: "You had a friend called Claire, you were friends with her since childhood until... Anyways get x9.99 Nutrients",
            cost: new Decimal(2000000),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",33)}
        },
        35: {
            title: "Afterthoughts",
            description: "1.7x Replication",
            cost: new Decimal("4e7"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",34)}
        },
        36: {
            title: "Are you ready?",
            description: "Infected Flies boost mRNA",
            cost: new Decimal("3e8"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.vi.infectedFlies.add(1).pow(0.4)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",35)}
        },
        41: {
            title: "Lore",
            description: "Unlock upgrades that spread out in 4 layers that will reveal some lore try to find them, Since they are autobuyed find them and read them, Weaken Tier 3 softcap",
            cost: new Decimal("1e9"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",36)}
        },
        42: {
            title: "You want speed get it!",
            description: "2x replication",
            cost: new Decimal("5e9"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",41)}
        },
        43: {
            title: "Strainy virus",
            description: "Virus strains boost mRNA",
            cost: new Decimal("1e11"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return Decimal.pow(30,player.vi.points)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",42)}
        },        
        44: {
            title: "Afterthought 2",
            description: "x1e4 DNA",
            cost: new Decimal("1e11"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",43)}
        },
        45: {
            title: "Virus gets many boosts",
            description: "2.2x Replication, x1000 Infected Flies, 3x Nutrients",
            cost: new Decimal("5e11"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",44)}
        },

        46: {
            title: "Digested DNA",
            description: "Enzymes Boost DNA",
            cost: new Decimal("1.7e12"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.m.points.pow(0.0007)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",45)}
        },
        51: {
            title: "Another symbiosis upgrade lol",
            description: "x1000 Infected Flies",
            cost: new Decimal("1e15"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasMilestone("s",9)}
        },
        52: {
            title: "Antivaccine",
            description: "Flies Boost Infected flies",
            cost: new Decimal("5e16"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.points.log(1e12)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",51)}
        },
        53: {
            title: "Get 11th Symbiont If you havent in previous update lol",
            description: "1e7x DNA",
            cost: new Decimal("7.5e16"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",52)}
        },
        54: {
            title: "Killing is tedious get that!",
            description: "x3 Dead Flies",
            cost: new Decimal("8e17"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",53)}
        },
        55: {
            title: "12th gonna be better",
            description: "x1e7 DNA",
            cost: new Decimal("5e18"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            unlocked() {return hasUpgrade("s",54)}
        },
        56: {
            title: "See?",
            description: "Virus Strains Boost Dead Flies",
            cost: new Decimal("1e19"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return Decimal.pow(1.1,player.vi.points)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",55)}
        },
        61: {
            title: "Many Symbionts right?",
            description: "Verity... Oops Varieties Boost Infected Flies",
            cost: new Decimal("3e21"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return Decimal.pow("1.8",player.v.points)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",56)}
        },
        62: {
            title: "Another Symbiosis upgrade, Do you think this layer is too big?",
            description: "Nutrients Boost rRNA",
            cost: new Decimal("1e26"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.s.nutrients.add(1).pow(0.02)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasMilestone("s",12)}
        },
        63: {
            title: "Good luck to get it",
            description: "Nutrients boost both rRNA and Dead Flies",
            cost: new Decimal("1e30"),
            currencyDisplayName: "Shared Nutrients",
            currencyInternalName: "nutrients",
            currencyLocation() { return player.s },
            effect() {
                return player.s.nutrients.add(1).pow(0.025)
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("s",62)}
        },
    },
    hotkeys: [
        {key: "s", description: "S: make a symbiosis with something", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasUpgrade('e', 112) || player.s.points.gte(1)},
})

addLayer("ge", {
    name: "genetic engineering", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "GE", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
            alpha: new Decimal(0), 
            rank: new Decimal(0),
            tier: new Decimal(0),
        }
    },
    color: "#969696",
    requires: new Decimal("1e8"), // Can be a function that takes requirement increases into account
    resource: "genes", // Name of prestige currency
    baseResource: "rRNA", // Name of resource prestige is based on
    baseAmount() {return player.u.rrna}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.3, // Prestige currency exponent
    branches: ["e","vi"],
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1);
        mult = mult.times(upgradeEffect('ge', 16));
        if(hasUpgrade('ge',32)) mult = mult.times(upgradeEffect('ge',32));
        return mult
    },

    alphaGain() {
        let level = player.ge.points;
        if (level.lte(0)) return new Decimal(0);
        
        let rate = player.ge.points.add(1).pow(0.2);
        rate = rate.times(buyableEffect('ge', 11));
        rate = rate.times(buyableEffect('ge', 12));
        rate = rate.times(Decimal.pow(1.6, player.ge.rank));
        rate = rate.times(Decimal.pow(10, player.ge.tier));
        if(hasUpgrade('ge',16)) rate = rate.times(4);
        if(hasUpgrade('ge',17)) rate = rate.times(3);
        if(hasUpgrade('ge',21)) rate = rate.times(upgradeEffect('ge',21));
        if(hasUpgrade('ge',23)) rate = rate.times(upgradeEffect('ge',23));
        if(hasUpgrade('ge',25)) rate = rate.times(upgradeEffect('ge',25));
        if(hasUpgrade('ge',26)) rate = rate.times(upgradeEffect('ge',26));
        if(hasUpgrade('ge',31)) rate = rate.times(upgradeEffect('ge',31));
        if(hasUpgrade('ge',33)) rate = rate.times(upgradeEffect('ge',33));
        if(hasUpgrade('ge',34)) rate = rate.times(upgradeEffect('ge',34));
        if(hasUpgrade('ge',37)) rate = rate.times(upgradeEffect('ge',37));
        if(hasUpgrade('ge',41)) rate = rate.times(upgradeEffect('ge',41));
        if(hasUpgrade('ge',42)) rate = rate.times(upgradeEffect('ge',42));
        if(hasUpgrade('ge',43)) rate = rate.times("1e10");
        if(hasUpgrade('ge',45)) rate = rate.times(upgradeEffect('ge',45));
        if(hasUpgrade('ge',47)) rate = rate.times("1e21");

        return rate
    },
    
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    // effect() {
	// 	return player.p.points.add(1).pow(0.9)
	// },
	// effectDescription() {
	// 	return "which are boosting flies eaten by "+format(tmp.p.effect) + "x"
	// },
    // passiveGeneration(){return hasMilestone("f",1)},
    row: 4, // Row the layer is in on the tree (0 is the first row)

    update(diff) {
        if (player.ge.unlocked) {
            player.ge.alpha = player.ge.alpha.add(this.alphaGain().mul(diff))
        }
        if (hasMilestone('ge', 1)) {
            if (layers.ge.buyables[11].canAfford()) {
                layers.ge.buyables[11].buyMax()
            }
            if (layers.ge.buyables[12].canAfford()) {
                layers.ge.buyables[12].buyMax()
            }
        }
    },

    onPrestige(gain) {
        player.u.rrna = new Decimal(0)
    },

    tabFormat: [
        "main-display",
        "prestige-button",
        "blank",
        ["display-text", function() {
            return `You have <h2 style='color: #b8b8b8;'>${format(player.ge.alpha)} α</h2> 
                    <br><small>(+${format(layers.ge.alphaGain())}/sec based on Genes)</small>`
        }],
        "blank",
        "milestones",
        "blank",
        ["display-text", function() {
            return `You have <h2 style='color: #a5a5a5;'>${format(player.ge.rank)} Ranks</h2> `
        }],
        ["display-text", function() {
            return `You have <h2 style='color: #c9c9c9;'>${format(player.ge.tier)} Tiers</h2> `
        }],
        "clickables",
        "blank",
        "buyables",
        "blank",
        "upgrades",
    ],
    milestones: {
        1: {
            requirementDescription: "Tier 1",
            done() { return player.ge.tier.gte(1) },
            effectDescription: "Autobuy Alpha generator",
            unlocked() { return hasMilestone("s",14) },
        },
        2: {
            requirementDescription: "Tier 10",
            done() { return player.ge.tier.gte(10) },
            effectDescription: "Generate 100% of rRNA per second",
            unlocked() { return hasMilestone("ge",1) },
        },
    },

    effect() {
        let eff = player.ge.points.add(1).pow(0.6);
         
        // eff = softcap(eff,new Decimal("1e278"),0.4);
        return eff
		
	},
	effectDescription() {
        return "which are boosting rRNA gain by "+format(tmp.ge.effect) + "x"
	},

    buyables: {
        11: {
            title: "Alpha Generator",
            cost(x = getBuyableAmount(this.layer, this.id)) {
                x = new Decimal(x);
                let base = new Decimal(15).mul(Decimal.pow(2.25, x));
                if (x.lte(100)) return base;

                let harsh = Decimal.pow(1.15, x.sub(83));
                return base.mul(harsh);
            },
            purchaseLimit: 1000,
            effect(x = getBuyableAmount(this.layer, this.id)) {
                return Decimal.pow(1.5, x)
            },
            display() {
                return `Cost: ${format(this.cost())} \nBought: ${getBuyableAmount(this.layer, this.id)}/1000\nEffect: ${format(this.effect())}x`
            },
            canAfford() {
                return player.ge.alpha.gte(this.cost()) && getBuyableAmount(this.layer, this.id).lt(this.purchaseLimit)
            },
            buy() {
                player.ge.alpha = player.ge.alpha.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            buyMax() {
                let currency = player.ge.alpha;
                let current = getBuyableAmount(this.layer, this.id);
                let limit = new Decimal(this.purchaseLimit);
                if (current.gte(limit) || !this.canAfford()) return;

                let baseCost = new Decimal(15);
                let growth = new Decimal(2.25);
                let harshGrowth = new Decimal(1.15);

                let costAt100 = this.cost(new Decimal(100));
                let maxAffordable;

                if (currency.lt(costAt100)) {
                    maxAffordable = currency.div(baseCost).log(growth).floor();
                } else {
                    let combinedGrowth = growth.mul(harshGrowth);
                    maxAffordable = currency
                        .div(costAt100)
                        .log(combinedGrowth)
                        .add(100)
                        .floor();
                }

                let targetLevel = Decimal.min(maxAffordable.add(1), limit);
                if (targetLevel.gt(current)) {
                    setBuyableAmount(this.layer, this.id, targetLevel);
                }
            }
        },
        12: {
            title: "Alpha Generator 2",
            cost(x = getBuyableAmount(this.layer, this.id)) {
                x = new Decimal(x);
                let base = new Decimal("1e400").mul(Decimal.pow(8, x));
                if (x.lte(1)) return base;

                let harsh = Decimal.pow(1.18, x);
                return base.mul(harsh);
            },
            purchaseLimit: 1000,
            effect(x = getBuyableAmount(this.layer, this.id)) {
                return Decimal.pow(2.5, x)
            },
            display() {
                return `Cost: ${format(this.cost())} \nBought: ${getBuyableAmount(this.layer, this.id)}/1000\nEffect: ${format(this.effect())}x`
            },
            canAfford() {
                return player.ge.alpha.gte(this.cost()) && getBuyableAmount(this.layer, this.id).lt(this.purchaseLimit)
            },
            buy() {
                player.ge.alpha = player.ge.alpha.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            buyMax() {
                let currency = player.ge.alpha;
                let current = getBuyableAmount(this.layer, this.id);
                let limit = new Decimal(this.purchaseLimit);
                if (current.gte(limit) || !this.canAfford()) return;

                let baseCost = new Decimal("1e400");
                let growth = new Decimal(8);
                let harshGrowth = new Decimal(1.18);

                let costAt100 = this.cost(new Decimal(1));
                let maxAffordable;

                if (currency.lt(costAt100)) {
                    maxAffordable = currency.div(baseCost).log(growth).floor();
                } else {
                    let combinedGrowth = growth.mul(harshGrowth);
                    maxAffordable = currency
                        .div(costAt100)
                        .log(combinedGrowth)
                        .add(1)
                        .floor();
                }

                let targetLevel = Decimal.min(maxAffordable.add(1), limit);
                if (targetLevel.gt(current)) {
                    setBuyableAmount(this.layer, this.id, targetLevel);
                }
            },
            unlocked() { return player.ge.alpha.gte("1e409"); }
        }
    },

    getSubReq(type, level) {
        level = new Decimal(level || 0);
        if (type === 'rank') {
            let base = new Decimal(10000);
            let normalScale = new Decimal(4.8).pow(level);
            let harsh = new Decimal(1.013).pow(level.pow(1.5));
            return base.times(normalScale).times(harsh);
        }
        if (type === 'tier') {
            let base = new Decimal(100);
            let normalScale = new Decimal(1.2).pow(level);
            let harsh = new Decimal(1.03).pow(level.pow(1.2));
            return base.times(normalScale).times(harsh);
        }
        return new Decimal(Infinity);
    },

    getMaxSubLevels(type) {
        let currency = new Decimal((type === 'rank') ? player.ge.alpha : player.ge.rank);
        let currentLevel = new Decimal(player.ge[type] || 0);

        if (currency.lt(layers.ge.getSubReq(type, currentLevel))) {
            return new Decimal(0);
        }

        let low = new Decimal(0);
        let high = new Decimal(1);
        while (currency.gte(layers.ge.getSubReq(type, currentLevel.add(high)))) {
            high = high.times(2);
        }

        for (let i = 0; i < 60; i++) {
            let mid = low.add(high).div(2).floor();
            if (mid.eq(low) || mid.eq(high)) break;

            let testLevel = currentLevel.add(mid);
            if (layers.ge.getSubReq(type, testLevel).lte(currency)) {
                low = mid;
            } else {
                high = mid;
            }
        }

        return low.add(1);
    },

    clickables: {
        11: {
            title: "Genetic Ranks",
            display() {
                let currentRank = new Decimal(player.ge.rank || 0);
                let gain = layers.ge.getMaxSubLevels('rank');
                let canAfford = gain.gt(0);
                let shownGain = canAfford ? gain : new Decimal(1);
                let reqLevel = canAfford ? currentRank.add(gain) : currentRank;
                let req = layers.ge.getSubReq('rank', reqLevel);

                return `Reset Alpha for <b>+${formatWhole(shownGain)}</b> Rank<br>
                        Requires: <b>${format(req)}</b> Alpha`;
            },
            canClick() {
                return new Decimal(player.ge.alpha || 0).gte(
                    layers.ge.getSubReq('rank', player.ge.rank || 0)
                );
            },
            onClick() {
                let gain = layers.ge.getMaxSubLevels('rank');
                if (gain.lte(0)) return;

                player.ge.rank = new Decimal(player.ge.rank || 0).add(gain);
                player.ge.alpha = new Decimal(0);
                setBuyableAmount("ge", 11, new Decimal(0));
                setBuyableAmount("ge", 12, new Decimal(0));
            },
            style: { "height": "90px", "width": "240px", "border-radius": "8px", "background-color": "#adadad" },
            unlocked() { return hasUpgrade("ge", 15); },
        },
        12: {
            title: "Genetic Tiers",
            display() {
                let currentTier = new Decimal(player.ge.tier || 0);
                let gain = layers.ge.getMaxSubLevels('tier');
                let canAfford = gain.gt(0);
                let shownGain = canAfford ? gain : new Decimal(1);
                let reqLevel = canAfford ? currentTier.add(gain) : currentTier;
                let req = layers.ge.getSubReq('tier', reqLevel);

                return `Reset Alpha and Ranks for <b>+${formatWhole(shownGain)}</b> Tier<br>
                        Requires: <b>${format(req)}</b> Ranks`;
            },
            canClick() {
                return new Decimal(player.ge.rank || 0).gte(
                    layers.ge.getSubReq('tier', player.ge.tier || 0)
                );
            },
            onClick() {
                let gain = layers.ge.getMaxSubLevels('tier');
                if (gain.lte(0)) return;

                player.ge.tier = new Decimal(player.ge.tier || 0).add(gain);
                player.ge.rank = new Decimal(0);
                player.ge.alpha = new Decimal(0);
                setBuyableAmount("ge", 11, new Decimal(0));
                setBuyableAmount("ge", 12, new Decimal(0));
            },
            style: { "height": "90px", "width": "240px", "border-radius": "8px", "background-color": "#d4d4d4" },
            unlocked() { return hasMilestone("s", 14); },
        },
    },

    upgrades:{
        11: {
            title: "Another Layer?",
            description: "For start you need x5 rRNA",
            cost: new Decimal("200"),
            currencyDisplayName: "α",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("u",47)}
        },
        12: {
            title: "Engineering Virus Fatality",
            description: "x4 Dead Flies",
            cost: new Decimal("2"),
            currencyDisplayName: "genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",11)}
        },
        13: {
            title: "Useful alpha",
            description: "Alpha boosts rRNA",
            cost: new Decimal("2000"),
            currencyDisplayName: "α",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.alpha.add(1).log(20)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",12)}
        },
        14: {
            title: "Reinventing Bicycle",
            description: "Genes Boost Dead Flies",
            cost: new Decimal("15"),
            currencyDisplayName: "genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.points.add(1).log(2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",13)}
        },
        15: {
            title: "New Feature Already?",
            description: "Unlock Genetic Ranks. Every Rank will multiply your alpha by 1.6x",
            cost: new Decimal("15000"),
            currencyDisplayName: "α",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",14)}
        },
        16: {
            title: "Ranked Genes",
            description: "Ranks boost Genes, x4 Alpha",
            cost: new Decimal("2"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.rank.add(1).pow(1.1)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",15)}
        },
        17: {
            title: "Ranked rRNA",
            description: "Ranks boost rRNA, x3 Alpha",
            cost: new Decimal("4"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.rank.add(1).pow(1.6)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",16)}
        },
        21: {
            title: "Ranked Alpha",
            description: "Alpha boosts itself",
            cost: new Decimal("10"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.alpha.add(1).pow(0.12)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",17)}
        },
        22: {
            title: "Why Greek letters kill flies?",
            description: "Alpha boost Dead Flies",
            cost: new Decimal("8e24"),
            currencyDisplayName: "Alpha",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.alpha.add(1).pow(0.1);
                eff = softcap(eff,new Decimal(1e20),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",21)}
        },
        23: {
            title: "Nutrients Boost Alpha",
            description: "Nutrients Boost Alpha",
            cost: new Decimal("28"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.s.nutrients.add(1).log(5)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",22)}
        },
        24: {
            title: "Where are my symbionts?",
            description: "x1e30 DNA",
            cost: new Decimal("5e5"),
            currencyDisplayName: "genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",23)}
        },
        25: {
            title: "Yay symbionts",
            description: "Symbionts boost Alpha",
            cost: new Decimal("1.5e6"),
            currencyDisplayName: "genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = Decimal.pow(1.6,player.s.points);
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",24)}
        },
        26: {
            title: "ALPHA male",
            description: "Woof! rRNA boosts Alpha",
            cost: new Decimal("83"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.u.rrna.add(1).pow(0.19)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",25)}
        },
        27: {
            title: "IMR lol",
            description: "x1e25 DNA",
            cost: new Decimal("110"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",26)}
        },
        31: {
            title: "Tiered Alpha",
            description: "Tiers boost alpha",
            cost: new Decimal("120"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.tier.add(1).pow(14)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",27)}
        },
        32: {
            title: "Tiered Genes",
            description: "Tiers boost Genes",
            cost: new Decimal("4"),
            currencyDisplayName: "Tiers",
            currencyInternalName: "tier",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.tier.add(1).pow(4)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",31)}
        },
        33: {
            title: "Flies are stronk",
            description: "Flies boost Alpha",
            cost: new Decimal("2e12"),
            currencyDisplayName: "Genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.points.add(1).log(2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",32)}
        },
        34: {
            title: "Actual genetic engineering?",
            description: "DNA boosts Alpha",
            cost: new Decimal("2e13"),
            currencyDisplayName: "Genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.e.points.add(1).log(1.3).times(50)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",33)}
        },
        35: {
            title: "I have a burnout",
            description: "tiers tiers tiers.... booost Rrna Claire is lore",
            cost: new Decimal("6"),
            currencyDisplayName: "Tiers",
            currencyInternalName: "tier",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.tier.add(1).times(Decimal.pow(7, player.ge.tier));
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",34)}
        },
        36: {
            title: "0.6 took too long",
            description: "Alpha boost rRNA",
            cost: new Decimal("1e16"),
            currencyDisplayName: "Genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.alpha.pow(0.025)
                eff = softcap(eff,new Decimal(1e10),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",35)}
        },
        37: {
            title: "GTA6 before 0.6",
            description: "Dead Flies Boost Alpha",
            cost: new Decimal("3e19"),
            currencyDisplayName: "Genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.vi.deadFlies.pow(0.14)           
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",36)}
        },
        41: {
            title: "CRISPR",
            description: "Genes Boost Alpha",
            cost: new Decimal("1e21"),
            currencyDisplayName: "Genes",
            currencyInternalName: "points",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.points.pow(0.4);
                eff = softcap(eff,new Decimal(1e10),0.2);
                if(hasUpgrade("ge",46)) eff = eff.pow(2);
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",37)}
        },
        42: {
            title: "mRNA forgotten",
            description: "mRNA boosts Alpha",
            cost: new Decimal("450"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.u.mrna.add(1).pow(0.012);
                eff = softcap(eff,new Decimal(1e10),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",41)}
        },
        43: {
            title: "Engineering genes",
            description: "x1e10 Alpha",
            cost: new Decimal("1e440"),
            currencyDisplayName: "Alpha",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",42)}
        },
        44: {
            title: "Engineering symbionts",
            description: "Alpha boosts DNA",
            cost: new Decimal("1e480"),
            currencyDisplayName: "Alpha",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.ge.alpha.add(1).pow(0.1);
                eff = softcap(eff,new Decimal(1e60),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",43)}
        },
        45: {
            title: "Alpha virions",
            description: "Virions boost Alpha",
            cost: new Decimal("590"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            effect() {
                let eff = player.vi.virions.add(1).pow(0.015);
                eff = softcap(eff,new Decimal(1e20),0.2)
                return eff
            },
            effectDisplay() { return `${format(this.effect())}x` },
            unlocked() {return hasUpgrade("ge",44)}
        },
        46: {
            title: "Unique",
            description: "Square effect of CRISPR",
            cost: new Decimal("670"),
            currencyDisplayName: "Ranks",
            currencyInternalName: "rank",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",45)}
        },
        47: {
            title: "Engineering Tiers",
            description: "x1e21 Alpha",
            cost: new Decimal("1e600"),
            currencyDisplayName: "Alpha",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",46)}
        },
        51: {
            title: "End of 0.6 Genetic Engineering",
            description: "x1e30 DNA",
            cost: new Decimal("1e700"),
            currencyDisplayName: "Alpha",
            currencyInternalName: "alpha",
            currencyLocation() { return player.ge },
            unlocked() {return hasUpgrade("ge",47)}
        },
    },
    hotkeys: [
        {key: "g", description: "G: Engineer Something", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return hasMilestone('s', 13) || player.ge.points.gte(1)},
})
