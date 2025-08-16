const {test, expect} = require('@playwright/test');
const {login}=require('../pageObjects/login');
const input = require('../testDataFiles/Credentials.json');

test('add entry for all vitals', async ({page})=>
    {
    //create entry for all vitals, check success toastmsg, check created data in table>created by/date
    const Email = input.username.PAT;
    const Password = input.password.PAT;
    const exp_Msg = 'Data created successfully';

    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    const formattedDate = day + '/' + month + '/' + year;

    const LoginClass = new login(page);
    await LoginClass.PageURL();
    await LoginClass.EmailLogin(Email, Password);
    await page.waitForLoadState('networkidle');
    await page.locator(".nav-pills li a").nth(9).click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    const creNam1 = await page.locator('h1.page-title').textContent();
    const creNam2 = await creNam1.trim();
    const creNam = creNam2.replace(/\s+/g, '');
    let value = [70,100,80,37,84,90,20,84,180,30,60];
    for(let i=0;i<value.length;i++){
    await page.locator('a.btn').click();
    await page.locator('.ng-arrow-wrapper').nth(0).click();
    const param = await page.locator('.ng-option').nth(i);
    const paramCode1 = await param.textContent();
    const paramCode = await paramCode1.trim();
    await param.click();
    await page.locator('.ng-arrow-wrapper').nth(1).click();
    await page.locator('.ng-option').nth(0).click();
    await page.getByPlaceholder('Value').fill(String(value[i]));
    await page.locator('button.btn-lg').nth(1).click();
    const tstMsg = await LoginClass.toastDetail.textContent();
    await expect(tstMsg).toEqual(exp_Msg);
    await page.locator('.p-toast-icon-close-icon').click();
    const tableR1 = await page.locator('.table tbody tr').nth(0);
    const tableR2 = await page.locator('.table tbody tr').nth(1);
    const tabParam1 = await tableR1.locator(' td').nth(2).textContent();
    const tabParam = tabParam1.trim();
    const tabParam2 = await tableR2.locator(' td').nth(2).textContent();
    const tabParam3 = tabParam2.trim();
    const tabValue = await tableR1.locator(' td').nth(4).textContent();
    const tabValue2 = await tableR2.locator(' td').nth(4).textContent();
    const tabCreat1 = await tableR1.locator(' td').nth(5).textContent();
    const tabCreat3 = await tableR2.locator(' td').nth(5).textContent();
    if(paramCode==tabParam){
        console.log("Entry created in row 1")
        await expect(paramCode).toEqual(tabParam);
        await expect(String(value[i])).toEqual(tabValue);
        const tabCreat2 = tabCreat1.split("  ");
        const tabCreat = tabCreat2[0].replace(/\s+/g, '');
        await expect(creNam).toEqual(tabCreat);
        const dat = tabCreat2[1].split(" ");
        await expect(dat[0]).toEqual(formattedDate);
    }
    else if(paramCode==tabParam3){
        console.log("Entry created in row 2")
        await expect(paramCode).toEqual(tabParam3);
        await expect(String(value[i])).toEqual(tabValue2);
        const tabCreat4 = tabCreat3.split("  ");
        const tabCreat = tabCreat4[0].replace(/\s+/g, '');
        await expect(creNam).toEqual(tabCreat);
        const dat = tabCreat4[1].split(" ");
        await expect(dat[0]).toEqual(formattedDate);
    }
    
    }

    })
